import {
  INITIAL_RESUME_SCANS,
  ADMIN_BATCH_ANALYTICS,
  INITIAL_JOB_ROLES,
} from './mockData.js';

let scansStore = [...INITIAL_RESUME_SCANS];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch resume scan history for the logged-in student.
 * TODO Day 3: replace with api.get('/scans/my')
 */
export async function getMyScans() {
  await delay(400);
  return { scans: [...scansStore] };
}

/**
 * Simulate uploading a PDF resume and running a heuristic skill-gap analysis.
 * TODO Day 3: replace with api.post('/scans', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
 */
export async function analyzeResume({ jobRoleId, fileName }) {
  await delay(400);

  const job =
    INITIAL_JOB_ROLES.find((j) => j.id === jobRoleId) || INITIAL_JOB_ROLES[0];
  const skills = job.requiredSkills || [];
  const splitIndex = Math.max(1, Math.ceil(skills.length * 0.7));
  const matchedSkills = skills.slice(0, splitIndex);
  const missingSkills = skills.slice(splitIndex);
  const heuristicScore = Math.round((matchedSkills.length / Math.max(1, skills.length)) * 100);

  const scan = {
    id: `scan-${Date.now()}`,
    jobRoleId: job.id,
    jobTitle: job.title,
    company: job.company,
    fileName: fileName || 'resume.pdf',
    heuristicScore,
    matchedSkills,
    missingSkills,
    feedback:
      missingSkills.length > 0
        ? `Good match for ${job.title}. Consider adding projects or keywords demonstrating ${missingSkills.join(', ')} to improve readiness.`
        : `Strong alignment with all core skills listed for ${job.title}. Quantify your impact in project bullet points.`,
    createdAt: new Date().toISOString(),
  };

  scansStore = [scan, ...scansStore];
  return { scan };
}

/**
 * Fetch batch-wide placement readiness analytics (Admin only).
 * TODO Day 3: replace with api.get('/admin/analytics')
 */
export async function getAdminAnalytics() {
  await delay(400);
  return {
    analytics: {
      ...ADMIN_BATCH_ANALYTICS,
      totalScans: ADMIN_BATCH_ANALYTICS.totalScans + (scansStore.length - INITIAL_RESUME_SCANS.length),
    },
  };
}
