import mongoose from 'mongoose';
import { extractText } from 'unpdf';
import { InterviewSession } from '../models/InterviewSession.js';
import { generateInterviewQuestion, evaluateInterviewAnswer } from '../services/ai.service.js';

const TOTAL_QUESTIONS = 5;
const inMemorySessions = new Map();
const sessionResumes = new Map();

const parseSkills = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
};

export const startInterview = async (req, res, next) => {
  try {
    const jobRoleId = req.body.jobRoleId;
    const jobTitle = req.body.jobTitle || 'Software Engineer';
    const company = req.body.company || '';
    const requiredSkills = parseSkills(req.body.requiredSkills);

    let resumeText = typeof req.body.resumeText === 'string' ? req.body.resumeText : '';
    if (req.file?.buffer) {
      try {
        const { text } = await extractText(new Uint8Array(req.file.buffer), {
          mergePages: true,
        });
        resumeText = (text || '').replace(/\s+/g, ' ').trim();
      } catch (err) {
        console.warn('Resume PDF parse failed, continuing without resume:', err.message);
      }
    }

    const firstQuestion = await generateInterviewQuestion({
      jobTitle,
      company,
      requiredSkills,
      resumeText,
      previousQuestions: [],
    });

    const canPersist =
      req.user?.id &&
      mongoose.Types.ObjectId.isValid(req.user.id) &&
      jobRoleId &&
      mongoose.Types.ObjectId.isValid(jobRoleId);

    if (canPersist) {
      const session = await InterviewSession.create({
        userId: req.user.id,
        jobRoleId,
        status: 'in_progress',
        turns: [],
      });
      const sessionId = session._id.toString();
      if (resumeText) sessionResumes.set(sessionId, resumeText);
      return res.status(201).json({
        sessionId,
        question: firstQuestion,
        resumeAttached: Boolean(resumeText),
        totalQuestions: TOTAL_QUESTIONS,
      });
    }

    const sessionId = `mem_${Date.now()}`;
    inMemorySessions.set(sessionId, {
      jobTitle,
      company,
      requiredSkills,
      resumeText,
      turns: [],
      questions: [firstQuestion],
    });

    return res.status(201).json({
      sessionId,
      question: firstQuestion,
      resumeAttached: Boolean(resumeText),
      totalQuestions: TOTAL_QUESTIONS,
    });
  } catch (err) {
    return next(err);
  }
};

export const submitAnswer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { question, answer } = req.body;

    if (id.startsWith('mem_')) {
      const session = inMemorySessions.get(id);
      if (!session) {
        return res.status(404).json({ message: 'Interview session not found' });
      }

      const evaluation = await evaluateInterviewAnswer({
        jobTitle: session.jobTitle,
        question,
        answer,
        resumeText: session.resumeText,
      });

      session.turns.push({
        question,
        answer,
        score: evaluation.score,
        feedback: evaluation.summary,
      });

      const completed = session.turns.length >= TOTAL_QUESTIONS;
      const overallScore = Number(
        (session.turns.reduce((sum, t) => sum + t.score, 0) / session.turns.length).toFixed(1)
      );

      let nextQuestion = null;
      if (!completed) {
        nextQuestion = await generateInterviewQuestion({
          jobTitle: session.jobTitle,
          company: session.company,
          requiredSkills: session.requiredSkills,
          resumeText: session.resumeText,
          previousQuestions: session.questions,
        });
        session.questions.push(nextQuestion);
      }

      return res.json({
        evaluation,
        nextQuestion,
        completed,
        overallScore,
      });
    }

    const session = await InterviewSession.findById(id).populate('jobRoleId');
    if (!session) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    const jobTitle = session.jobRoleId?.title || 'Software Engineer';
    const company = session.jobRoleId?.company || '';
    const requiredSkills = session.jobRoleId?.requiredSkills || [];

    const resumeText = sessionResumes.get(id) || '';
    const evaluation = await evaluateInterviewAnswer({ jobTitle, question, answer, resumeText });

    session.turns.push({
      question,
      answer,
      score: evaluation.score,
      feedback: evaluation.summary,
    });

    const completed = session.turns.length >= TOTAL_QUESTIONS;
    session.overallScore = Number(
      (session.turns.reduce((sum, t) => sum + t.score, 0) / session.turns.length).toFixed(1)
    );
    if (completed) {
      session.status = 'completed';
      sessionResumes.delete(id);
    }
    await session.save();

    let nextQuestion = null;
    if (!completed) {
      nextQuestion = await generateInterviewQuestion({
        jobTitle,
        company,
        requiredSkills,
        resumeText,
        previousQuestions: session.turns.map((t) => t.question),
      });
    }

    return res.json({
      evaluation,
      nextQuestion,
      completed,
      overallScore: session.overallScore,
    });
  } catch (err) {
    return next(err);
  }
};
