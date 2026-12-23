import { INITIAL_JOB_ROLES } from './mockData.js';

// In-memory store for Day 2 demo mutations (creating new job roles as Admin)
let jobsStore = [...INITIAL_JOB_ROLES];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch paginated, searchable, sortable active job roles.
 * TODO Day 3: replace with api.get('/jobs', { params: { page, limit, search, sortBy } })
 */
export async function getJobs({
  page = 1,
  limit = 5,
  search = '',
  sortBy = 'createdAt',
} = {}) {
  await delay(400);

  const query = search.trim().toLowerCase();
  let filtered = jobsStore.filter((job) => job.isActive);

  if (query) {
    filtered = filtered.filter(
      (job) =>
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.requiredSkills.some((skill) => skill.toLowerCase().includes(query))
    );
  }

  filtered.sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'company') return a.company.localeCompare(b.company);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  const jobs = filtered.slice(start, start + limit);

  return {
    jobs,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  };
}

/**
 * Create a new job role (Admin only on backend).
 * TODO Day 3: replace with api.post('/jobs', payload)
 */
export async function createJobRole({ title, company, description, requiredSkills }) {
  await delay(400);

  const newJob = {
    id: `job-${Date.now()}`,
    title: title.trim(),
    company: company.trim(),
    description: description.trim(),
    requiredSkills: requiredSkills.map((s) => s.trim()).filter(Boolean),
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  jobsStore = [newJob, ...jobsStore];
  return { job: newJob };
}
