import mongoose from 'mongoose';
import { extractText } from 'unpdf';
import { ResumeScan } from '../models/ResumeScan.js';
import { JobRole } from '../models/JobRole.js';
import { User } from '../models/User.js';
import { analyzeResumeAgainstJD } from '../services/ai.service.js';

/**
 * POST /api/scans
 * Runs a free or premium resume-to-JD heuristic scan.
 * Premium mode requires premiumScanCredits > 0 (HTTP 402 otherwise) and atomically decrements 1 credit.
 */
export const createScan = async (req, res, next) => {
  try {
    const { jobRoleId, scanType = 'free', jobTitle, company, requiredSkills, jobDescription } =
      req.body;

    if (!req.file?.buffer) {
      return res.status(400).json({ message: 'Please upload a PDF resume (max 5MB).' });
    }

    const isPremium = scanType === 'premium';
    if (isPremium) {
      const freshUser = await User.findById(req.user._id).select('premiumScanCredits');
      if (!freshUser || freshUser.premiumScanCredits <= 0) {
        return res.status(402).json({
          message: 'No premium scan credits remaining. Purchase a pack to run a Premium Deep Scan.',
        });
      }
    }

    let resumeText = '';
    try {
      const { text } = await extractText(new Uint8Array(req.file.buffer), {
        mergePages: true,
      });
      resumeText = (text || '').replace(/\s+/g, ' ').trim();
    } catch (err) {
      return res.status(400).json({ message: `Could not read PDF file: ${err.message}` });
    }

    let job = null;
    if (jobRoleId && mongoose.Types.ObjectId.isValid(jobRoleId)) {
      job = await JobRole.findById(jobRoleId);
    }

    const parsedSkills = Array.isArray(requiredSkills)
      ? requiredSkills
      : typeof requiredSkills === 'string' && requiredSkills.trim()
        ? JSON.parse(requiredSkills)
        : [];

    const targetTitle = job?.title || jobTitle || 'Software Engineer';
    const targetCompany = job?.company || company || 'Campus Drive';
    const targetSkills = job?.requiredSkills || parsedSkills;
    const targetDescription = job?.description || jobDescription || '';

    const analysis = await analyzeResumeAgainstJD({
      jobTitle: targetTitle,
      company: targetCompany,
      requiredSkills: targetSkills,
      jobDescription: targetDescription,
      resumeText,
      scanType: isPremium ? 'premium' : 'free',
    });

    let savedScan = null;
    if (job) {
      savedScan = await ResumeScan.create({
        userId: req.user._id,
        jobRoleId: job._id,
        heuristicScore: analysis.heuristicScore,
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        feedback: analysis.feedback,
      });
    }

    let remainingCredits = req.user.premiumScanCredits ?? 0;
    if (isPremium) {
      const updatedUser = await User.findOneAndUpdate(
        { _id: req.user._id, premiumScanCredits: { $gt: 0 } },
        { $inc: { premiumScanCredits: -1 } },
        { new: true }
      ).select('premiumScanCredits');

      if (!updatedUser) {
        return res.status(402).json({
          message: 'Insufficient premium scan credits.',
        });
      }
      remainingCredits = updatedUser.premiumScanCredits;
    }

    return res.status(201).json({
      scan: {
        id: savedScan?._id || `scan_${Date.now()}`,
        jobTitle: targetTitle,
        company: targetCompany,
        scanType: isPremium ? 'premium' : 'free',
        ...analysis,
        createdAt: savedScan?.createdAt || new Date().toISOString(),
      },
      premiumScanCredits: remainingCredits,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/scans
 * Returns the authenticated student's scan history.
 */
export const listMyScans = async (req, res, next) => {
  try {
    const scans = await ResumeScan.find({ userId: req.user._id })
      .populate('jobRoleId', 'title company')
      .sort({ createdAt: -1 })
      .limit(20);

    return res.json({ scans });
  } catch (err) {
    return next(err);
  }
};
