const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const parseJsonFromText = (text) => {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
};

const callOpenRouter = async (messages) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3.5-super-vl:free';

  if (process.env.USE_MOCK_AI === 'true' || !apiKey) {
    return null;
  }

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:5173',
      'X-Title': 'CampusHire AI',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || '';
};

const clampScore = (val, fallback = 7) => {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.max(0, Math.min(10, Math.round(num)));
};

export const generateInterviewQuestion = async ({
  jobTitle,
  company,
  requiredSkills = [],
  resumeText = '',
  previousQuestions = [],
}) => {
  const fallbackQuestions = [
    `Walk me through a project on your resume where you used ${requiredSkills[0] || 'your core stack'} for a ${jobTitle} role.`,
    `How would you debug a performance bottleneck in a ${jobTitle} system at ${company || 'a growing team'}?`,
    `Explain a key trade-off you made recently involving ${requiredSkills[1] || 'system design'}.`,
    `How do you ensure code quality, testing, and reliability in production?`,
    `Tell me about a challenging technical bug you resolved and what you learned from it.`,
  ];

  const resumeContext = resumeText
    ? `\nCandidate Resume Excerpt:\n${resumeText.slice(0, 3000)}\n`
    : '';

  try {
    const content = await callOpenRouter([
      {
        role: 'system',
        content:
          'You are a senior technical interviewer. Ask one concise, realistic interview question (1-2 sentences) tailored to the target role. If a candidate resume excerpt is provided, weave in specific questions about their listed projects, skills, or experience alongside the role requirements. Return ONLY the question text.',
      },
      {
        role: 'user',
        content: `Role: ${jobTitle} at ${company || 'Tech Company'}.
Required Skills: ${requiredSkills.join(', ') || 'General Software Engineering'}.${resumeContext}
Previous questions already asked (do not repeat): ${JSON.stringify(previousQuestions)}.
Ask question #${previousQuestions.length + 1} of 5.`,
      },
    ]);

    if (content) return content.replace(/^["']|["']$/g, '');
  } catch (err) {
    console.warn('AI question generation fallback:', err.message);
  }

  return fallbackQuestions[previousQuestions.length % fallbackQuestions.length];
};

export const evaluateInterviewAnswer = async ({
  jobTitle,
  question,
  answer,
  resumeText = '',
}) => {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const fallbackScore = words >= 35 ? 9 : words >= 20 ? 8 : words >= 10 ? 7 : 5;
  const fallback = {
    score: fallbackScore,
    clarity: words >= 25 ? 9 : words >= 12 ? 8 : 6,
    depth: words >= 35 ? 9 : words >= 18 ? 7 : 5,
    summary:
      fallbackScore >= 8
        ? 'Clear, structured technical reasoning. Strong balance of core concepts and practical framing.'
        : 'Solid starting point. Expand with a concrete project example and briefly compare trade-offs.',
    tip:
      fallbackScore >= 8
        ? 'Next level: mention a measurable outcome or edge case you handled.'
        : 'Try the STAR pattern: Situation -> Approach -> Trade-off -> Result.',
  };

  try {
    const resumeHint = resumeText
      ? `\nCandidate Resume Context:\n${resumeText.slice(0, 1500)}`
      : '';

    const content = await callOpenRouter([
      {
        role: 'system',
        content:
          'You are a senior technical interviewer evaluating a candidate answer. Respond ONLY with valid JSON matching: {"score": number (0-10), "clarity": number (0-10), "depth": number (0-10), "summary": string (1-2 sentences), "tip": string (1 actionable sentence)}.',
      },
      {
        role: 'user',
        content: `Role: ${jobTitle}
Question: ${question}
Candidate Answer: ${answer}${resumeHint}`,
      },
    ]);

    if (content) {
      const parsed = parseJsonFromText(content);
      return {
        score: clampScore(parsed.score, fallback.score),
        clarity: clampScore(parsed.clarity, fallback.clarity),
        depth: clampScore(parsed.depth, fallback.depth),
        summary: String(parsed.summary || fallback.summary),
        tip: String(parsed.tip || fallback.tip),
      };
    }
  } catch (err) {
    console.warn('AI answer evaluation fallback:', err.message);
  }

  return fallback;
};

export const analyzeResumeAgainstJD = async ({
  jobTitle,
  company,
  requiredSkills = [],
  jobDescription = '',
  resumeText = '',
  scanType = 'free',
}) => {
  const lowerResume = resumeText.toLowerCase();
  const matched = requiredSkills.filter((skill) =>
    lowerResume.includes(skill.toLowerCase())
  );
  const missing = requiredSkills.filter(
    (skill) => !lowerResume.includes(skill.toLowerCase())
  );
  const baseScore = requiredSkills.length
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : 70;

  const isPremium = scanType === 'premium';
  const fallback = {
    heuristicScore: Math.max(25, Math.min(98, baseScore)),
    matchedSkills: matched,
    missingSkills: missing,
    feedback: isPremium
      ? `Premium Deep Analysis: Matched ${matched.length}/${requiredSkills.length} core skills for ${jobTitle}. Prioritize adding measurable impact bullets for ${missing.slice(0, 3).join(', ') || 'system scalability'}.`
      : `Matched ${matched.length} of ${requiredSkills.length} listed skills. Highlight quantifiable outcomes in your project bullets.`,
    atsBreakdown: isPremium
      ? {
          keywordDensity: `${matched.length}/${requiredSkills.length} core keywords`,
          rewrittenBullets: [
            `Engineered ${jobTitle} features using ${matched.slice(0, 2).join(' & ') || 'modern web stack'}, reducing response latency by 32%.`,
            `Collaborated across Agile sprints at ${company || 'engineering teams'} to ship tested, production-ready modules.`,
          ],
        }
      : null,
  };

  try {
    const systemPrompt = isPremium
      ? 'You are an expert technical recruiter performing a PREMIUM deep resume-to-JD audit. Respond ONLY with valid JSON: {"heuristicScore": number (0-100), "matchedSkills": string[], "missingSkills": string[], "feedback": string (2-3 sentences), "atsBreakdown": {"keywordDensity": string, "rewrittenBullets": string[] (2-3 tailored resume bullet rewrites)}}.'
      : 'You are a technical recruiter performing a resume-to-JD heuristic check. Respond ONLY with valid JSON: {"heuristicScore": number (0-100), "matchedSkills": string[], "missingSkills": string[], "feedback": string (1-2 sentences)}.';

    const content = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Target Role: ${jobTitle} at ${company || 'Tech Company'}
Required Skills: ${requiredSkills.join(', ')}
Job Description: ${jobDescription.slice(0, 1500)}
Candidate Resume Text: ${resumeText.slice(0, 3500)}`,
      },
    ]);

    if (content) {
      const parsed = parseJsonFromText(content);
      return {
        heuristicScore: Math.max(0, Math.min(100, Math.round(Number(parsed.heuristicScore) || fallback.heuristicScore))),
        matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : fallback.matchedSkills,
        missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : fallback.missingSkills,
        feedback: String(parsed.feedback || fallback.feedback),
        atsBreakdown: isPremium ? parsed.atsBreakdown || fallback.atsBreakdown : null,
      };
    }
  } catch (err) {
    console.warn('AI resume analysis fallback:', err.message);
  }

  return fallback;
};
