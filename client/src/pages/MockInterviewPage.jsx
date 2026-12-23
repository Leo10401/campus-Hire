import { useState } from 'react';
import api from '../services/api.js';
import { INITIAL_JOB_ROLES, MOCK_INTERVIEW_QUESTIONS } from '../services/mockData.js';

const TOTAL_QUESTIONS = 5;

const buildSimulatedFeedback = (answer) => {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const score = words >= 35 ? 9 : words >= 20 ? 8 : words >= 10 ? 7 : 5;
  const clarity = words >= 25 ? 9 : words >= 12 ? 8 : 6;
  const depth = words >= 35 ? 9 : words >= 18 ? 7 : 5;
  const summary =
    score >= 8
      ? 'Clear, structured technical reasoning. Strong balance of core concepts and practical framing.'
      : 'Solid starting point. Expand with a concrete project example and briefly compare trade-offs.';
  const tip =
    score >= 8
      ? 'Next level: mention a measurable outcome or edge case you handled.'
      : 'Try the STAR pattern: Situation → Approach → Trade-off → Result.';
  return { score, clarity, depth, summary, tip };
};

export default function MockInterviewPage() {
  const [selectedJobId, setSelectedJobId] = useState(INITIAL_JOB_ROLES[0].id);
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [turns, setTurns] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [sessionId, setSessionId] = useState(null);
  const [aiQuestions, setAiQuestions] = useState([]);
  const [pendingNextQuestion, setPendingNextQuestion] = useState(null);
  const [starting, setStarting] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeAttached, setResumeAttached] = useState(false);

  const selectedJob =
    INITIAL_JOB_ROLES.find((j) => j.id === selectedJobId) || INITIAL_JOB_ROLES[0];
  const fallbackQuestions =
    MOCK_INTERVIEW_QUESTIONS[selectedJobId] || MOCK_INTERVIEW_QUESTIONS.default;
  const questions = aiQuestions.length > 0 ? aiQuestions : fallbackQuestions;

  const isCompleted = turns.length >= TOTAL_QUESTIONS;
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const overallScore =
    turns.length > 0
      ? (turns.reduce((sum, t) => sum + t.score, 0) / turns.length).toFixed(1)
      : '0.0';

  const handleStart = async () => {
    setTurns([]);
    setCurrentIndex(0);
    setAnswer('');
    setFeedback(null);
    setPendingNextQuestion(null);
    setStarting(true);

    try {
      const formData = new FormData();
      formData.append('jobRoleId', selectedJob.id);
      formData.append('jobTitle', selectedJob.title);
      formData.append('company', selectedJob.company);
      formData.append('requiredSkills', JSON.stringify(selectedJob.requiredSkills || []));
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const { data } = await api.post('/interviews/start', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSessionId(data.sessionId);
      setAiQuestions([data.question]);
      setResumeAttached(Boolean(data.resumeAttached));
    } catch {
      setSessionId(null);
      setAiQuestions([]);
      setResumeAttached(false);
    } finally {
      setStarting(false);
      setStarted(true);
    }
  };

  const handleReset = () => {
    setStarted(false);
    setSessionId(null);
    setAiQuestions([]);
    setPendingNextQuestion(null);
    setTurns([]);
    setCurrentIndex(0);
    setAnswer('');
    setFeedback(null);
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;

    const currentQuestion = questions[currentIndex];
    setSubmitting(true);

    let evaluation;
    if (sessionId) {
      try {
        const { data } = await api.post(`/interviews/${sessionId}/answer`, {
          question: currentQuestion,
          answer: answer.trim(),
        });
        evaluation = data.evaluation;
        if (data.nextQuestion) {
          setPendingNextQuestion(data.nextQuestion);
        }
      } catch {
        evaluation = buildSimulatedFeedback(answer);
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 400));
      evaluation = buildSimulatedFeedback(answer);
    }

    setTurns((prev) => [
      ...prev,
      {
        question: currentQuestion,
        answer: answer.trim(),
        score: evaluation.score,
        clarity: evaluation.clarity,
        depth: evaluation.depth,
        feedback: evaluation.summary,
        tip: evaluation.tip,
      },
    ]);
    setFeedback(evaluation);
    setAnswer('');
    setSubmitting(false);
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    if (pendingNextQuestion) {
      setAiQuestions((prev) => [...prev, pendingNextQuestion]);
      setPendingNextQuestion(null);
    }
    setCurrentIndex((prev) => Math.min(prev + 1, TOTAL_QUESTIONS - 1));
  };

  const targetWords = 35;
  const readinessPct = Math.min(100, Math.round((wordCount / targetWords) * 100));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:h-[calc(100vh-4.1rem)] lg:overflow-hidden lg:px-8 lg:py-5">
      {/* Compact Studio Header */}
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E6E4DD] pb-3.5">
        <div className="flex items-center gap-3">
          <div className="hidden h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A2F] font-serif text-sm font-semibold text-white sm:flex">
            AI
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-xl font-medium leading-none text-[#141413] sm:text-2xl">
                Interview Studio
              </h1>
              <span className="rounded-full border border-[#E6E4DD] bg-[#F4F2EC] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#5E5D58]">
                {started && !isCompleted ? 'Live Session' : isCompleted ? 'Completed' : 'Setup'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5E5D58]">
              {selectedJob.title} · {selectedJob.company}
            </p>
          </div>
        </div>

        {/* Question Stepper Pills (shown during active session) */}
        {started && (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex" aria-label="Question progress">
              {Array.from({ length: TOTAL_QUESTIONS }).map((_, idx) => {
                const done = idx < turns.length;
                const active = !isCompleted && idx === currentIndex;
                return (
                  <span
                    key={idx}
                    className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition ${
                      done
                        ? 'bg-[#1F6E4B] text-white'
                        : active
                          ? 'border-2 border-[#1E3A2F] bg-[#ECF5F0] text-[#1E3A2F]'
                          : 'border border-[#E6E4DD] bg-white text-[#8C8A82]'
                    }`}
                  >
                    {done ? '✓' : idx + 1}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-l border-[#E6E4DD] pl-3">
              <span className="rounded-full bg-[#ECF5F0] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#1F6E4B]">
                Avg {overallScore}/10
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-[#D4D0C5] bg-white px-3 py-1 text-xs font-semibold text-[#5E5D58] transition hover:bg-[#F4F2EC] hover:text-[#141413]"
              >
                Switch role
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STATE 1: Setup Screen (Fits cleanly in 1 viewport) */}
      {!started && (
        <div className="grid min-h-0 flex-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C25E2A]">
                Focused Practice Mode
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-[1.12] font-medium text-[#141413] sm:text-4xl">
                Rehearse real technical questions <span className="italic text-[#1E3A2F]">distraction-free.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5E5D58]">
                A structured five-turn mock interview tailored to your target job description,
                with instant rubric scoring on clarity and technical depth.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-[#E6E4DD] pt-5">
              <div>
                <p className="font-mono text-xl font-semibold text-[#141413]">05</p>
                <p className="text-[11px] text-[#8C8A82]">Role Prompts</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#141413]">~10m</p>
                <p className="text-[11px] text-[#8C8A82]">Est. Duration</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-[#1F6E4B]">Instant</p>
                <p className="text-[11px] text-[#8C8A82]">AI Rubric</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(20,20,19,0.18)] sm:p-7">
              <div>
                <label
                  htmlFor="interview-role"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5E5D58]"
                >
                  Select target job role
                </label>
                <select
                  id="interview-role"
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-4 py-2.5 text-sm font-medium text-[#141413]"
                >
                  {INITIAL_JOB_ROLES.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {job.company}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="interview-resume"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5E5D58]"
                >
                  Attach resume PDF (optional — AI asks from your projects &amp; role)
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="interview-resume"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-[#5E5D58] file:mr-3 file:rounded-full file:border-0 file:bg-[#ECF5F0] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#1F6E4B] hover:file:bg-[#DCEEE4]"
                  />
                  {resumeFile && (
                    <button
                      type="button"
                      onClick={() => setResumeFile(null)}
                      className="shrink-0 text-xs font-medium text-[#C25E2A] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] p-4">
                <p className="text-sm leading-relaxed text-[#5E5D58]">
                  {selectedJob.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {selectedJob.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#E6E4DD] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#5E5D58]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#8C8A82]">
                  Simulated rubric mode · Day 3 connects live AI backend
                </p>
                <button
                  type="button"
                  onClick={handleStart}
                  className="rounded-full bg-[#1E3A2F] px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
                >
                  Begin session →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: Active Single-Screen Split Pane */}
      {started && !isCompleted && (
        <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-12">
          {/* Left Pane: Prompt + Session Timeline */}
          <div className="flex min-h-0 flex-col gap-4 lg:col-span-5">
            {/* Prompt Card */}
            <div className="flex shrink-0 flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-[0_12px_32px_-20px_rgba(20,20,19,0.12)]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#1E3A2F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1F6E4B]" aria-hidden="true" />
                    Interviewer Prompt
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#8C8A82]">
                    {Math.min(currentIndex + 1, TOTAL_QUESTIONS)} / {TOTAL_QUESTIONS}
                  </span>
                </div>
                <p className="mt-4 font-serif text-xl leading-[1.3] text-[#141413] sm:text-[22px]">
                  {questions[currentIndex]}
                </p>
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] px-3.5 py-2.5 text-xs text-[#5E5D58]">
                <span className="font-semibold text-[#C25E2A]">Tip:</span>
                <span>Aim for a concise concept explanation plus one concrete example.</span>
              </div>
            </div>

            {/* Compact Turn History (scrolls internally only if needed) */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white">
              <div className="flex shrink-0 items-center justify-between border-b border-[#E6E4DD] bg-[#F4F2EC]/60 px-4 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5D58]">
                  Completed Turns
                </span>
                <span className="font-mono text-[11px] text-[#8C8A82]">
                  {turns.length} / {TOTAL_QUESTIONS}
                </span>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {turns.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#8C8A82]">
                    Your scored responses will appear here as you progress.
                  </p>
                ) : (
                  turns.map((turn, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#141413]">
                          Q{idx + 1}: {turn.question}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5E5D58]">
                          {turn.feedback}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#ECF5F0] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#1F6E4B]">
                        {turn.score}/10
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Pane: Answer Workspace OR Instant Feedback */}
          <div className="flex min-h-0 flex-col lg:col-span-7">
            {feedback ? (
              <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-[#CBE2D6] bg-white p-6 shadow-[0_12px_32px_-20px_rgba(31,110,75,0.18)]">
                <div className="space-y-5 overflow-y-auto pr-1">
                  <div className="flex items-start justify-between gap-4 border-b border-[#E6E4DD] pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1F6E4B]">
                        Evaluation Complete
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-medium text-[#141413]">
                        Rubric feedback
                      </h2>
                    </div>
                    <div className="rounded-xl border border-[#CBE2D6] bg-[#ECF5F0] px-4 py-2 text-center">
                      <p className="font-mono text-2xl font-bold leading-none tabular-nums text-[#1F6E4B]">
                        {feedback.score}
                        <span className="text-xs font-medium text-[#1F6E4B]/70">/10</span>
                      </p>
                    </div>
                  </div>

                  {/* Mini Metric Bars */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#5E5D58]">Clarity</span>
                        <span className="font-mono font-semibold text-[#141413]">
                          {feedback.clarity}/10
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E6E4DD]">
                        <div
                          className="h-full rounded-full bg-[#1E3A2F]"
                          style={{ width: `${feedback.clarity * 10}%` }}
                        />
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#5E5D58]">Technical Depth</span>
                        <span className="font-mono font-semibold text-[#141413]">
                          {feedback.depth}/10
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E6E4DD]">
                        <div
                          className="h-full rounded-full bg-[#1F6E4B]"
                          style={{ width: `${feedback.depth * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#141413]">{feedback.summary}</p>

                  <div className="rounded-xl border border-[#E7C2B0] bg-[#FBF1EB] p-3.5 text-xs text-[#7D3512]">
                    <span className="font-semibold">Coach suggestion: </span>
                    {feedback.tip}
                  </div>
                </div>

                <div className="mt-5 flex shrink-0 items-center justify-between border-t border-[#E6E4DD] pt-4">
                  <span className="font-mono text-xs text-[#8C8A82]">
                    {turns.length} of {TOTAL_QUESTIONS} completed
                  </span>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-full bg-[#1E3A2F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
                  >
                    {turns.length >= TOTAL_QUESTIONS ? 'View session summary →' : 'Next question →'}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitAnswer}
                className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white shadow-[0_12px_32px_-20px_rgba(20,20,19,0.12)]"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-[#E6E4DD] bg-[#F4F2EC]/50 px-5 py-2.5">
                  <label
                    htmlFor="interview-answer"
                    className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5D58]"
                  >
                    Your response
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#8C8A82]">
                    {wordCount} words
                  </span>
                </div>

                <textarea
                  id="interview-answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Structure your answer clearly: start with the core concept, explain your approach, and include a real example or trade-off..."
                  aria-required="true"
                  className="min-h-[180px] flex-1 resize-none border-0 bg-white p-5 text-[15px] leading-relaxed text-[#141413] placeholder-[#8C8A82] focus:ring-0"
                />

                <div className="flex shrink-0 flex-col gap-3 border-t border-[#E6E4DD] bg-[#FBFBF9] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#E6E4DD]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          readinessPct >= 100 ? 'bg-[#1F6E4B]' : 'bg-[#C25E2A]'
                        }`}
                        style={{ width: `${readinessPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#5E5D58]">
                      {wordCount >= 35
                        ? 'Strong response length'
                        : `Aim for ~${targetWords} words for full depth`}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !answer.trim()}
                    className="rounded-full bg-[#1E3A2F] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? 'Evaluating...' : 'Submit response'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* STATE 3: Completed Summary (Single-Screen Bento) */}
      {started && isCompleted && (
        <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-12">
          {/* Left Summary Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-4">
            <div className="space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1F6E4B]">
                  Session Complete
                </p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#141413]">
                  Overall readout
                </h2>
                <p className="mt-1 text-xs text-[#5E5D58]">
                  {selectedJob.title} · {selectedJob.company}
                </p>
              </div>

              <div className="rounded-2xl border border-[#CBE2D6] bg-[#ECF5F0] p-5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F6E4B]">
                  Average Score
                </p>
                <p className="mt-1 font-mono text-5xl font-bold tabular-nums text-[#1F6E4B]">
                  {overallScore}
                </p>
                <p className="mt-1 font-mono text-xs text-[#1F6E4B]/80">out of 10.0</p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-2">
                  <span className="text-[#5E5D58]">Questions answered</span>
                  <span className="font-mono font-semibold text-[#141413]">
                    {turns.length} / {TOTAL_QUESTIONS}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-2">
                  <span className="text-[#5E5D58]">Highest turn</span>
                  <span className="font-mono font-semibold text-[#1F6E4B]">
                    {Math.max(...turns.map((t) => t.score))}/10
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleStart}
                className="w-full rounded-full bg-[#1E3A2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
              >
                Practice again
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full rounded-full border border-[#D4D0C5] bg-white px-5 py-2 text-xs font-semibold text-[#5E5D58] transition hover:bg-[#F4F2EC]"
              >
                Choose another role
              </button>
            </div>
          </div>

          {/* Right Scrollable Transcript */}
          <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white lg:col-span-8">
            <div className="shrink-0 border-b border-[#E6E4DD] bg-[#F4F2EC]/60 px-5 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E5D58]">
                Turn-by-Turn Transcript &amp; Feedback
              </h3>
            </div>
            <div className="flex-1 divide-y divide-[#E6E4DD] overflow-y-auto px-5">
              {turns.map((turn, idx) => (
                <div key={idx} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#141413]">
                      Q{idx + 1}. {turn.question}
                    </p>
                    <span className="shrink-0 rounded-full bg-[#ECF5F0] px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#1F6E4B]">
                      {turn.score}/10
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E5D58]">
                    <span className="font-semibold text-[#141413]">You:</span> {turn.answer}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1F6E4B]">
                    <span className="font-semibold">Feedback:</span> {turn.feedback}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
