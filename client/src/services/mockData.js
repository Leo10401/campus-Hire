export const INITIAL_JOB_ROLES = [
  {
    id: 'job-1',
    title: 'Full-Stack MERN Developer',
    company: 'Infosys FinTech Labs',
    description:
      'Build scalable placement and enterprise analytics web applications using MongoDB, Express, React, and Node.js with RESTful API design.',
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
    isActive: true,
    createdAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'job-2',
    title: 'Frontend Engineer (React)',
    company: 'Razorpay Campus',
    description:
      'Craft accessible, responsive payment dashboards and component libraries with React, TypeScript fundamentals, and modern state management.',
    requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Accessibility', 'Git', 'Testing'],
    isActive: true,
    createdAt: '2026-12-12T10:30:00.000Z',
  },
  {
    id: 'job-3',
    title: 'Backend Node.js Developer',
    company: 'TCS Digital',
    description:
      'Design secure microservices, JWT cookie-based authentication, Zod validation pipelines, and indexed MongoDB schemas.',
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'SQL', 'Docker'],
    isActive: true,
    createdAt: '2026-12-14T11:15:00.000Z',
  },
  {
    id: 'job-4',
    title: 'Associate Cloud & DevOps Engineer',
    company: 'Wipro Cloud Studio',
    description:
      'Assist in CI/CD automation, containerization, monitoring, and cloud deployment workflows across Linux environments.',
    requiredSkills: ['Linux', 'Docker', 'Git', 'CI/CD', 'AWS', 'Networking'],
    isActive: true,
    createdAt: '2026-12-15T14:00:00.000Z',
  },
  {
    id: 'job-5',
    title: 'Data Analyst Intern',
    company: 'Deloitte USI',
    description:
      'Analyze campus placement datasets, build SQL queries, create executive dashboards, and communicate actionable insights.',
    requiredSkills: ['SQL', 'Python', 'Excel', 'Data Visualization', 'Statistics'],
    isActive: true,
    createdAt: '2026-12-16T08:45:00.000Z',
  },
  {
    id: 'job-6',
    title: 'Software Engineer Trainee',
    company: 'Accenture Technology',
    description:
      'Contribute to full-stack web features, bug fixes, and agile sprints while learning enterprise engineering standards.',
    requiredSkills: ['JavaScript', 'Java', 'SQL', 'Git', 'DSA', 'REST APIs'],
    isActive: true,
    createdAt: '2026-12-17T16:20:00.000Z',
  },
  {
    id: 'job-7',
    title: 'QA Automation Engineer',
    company: 'Cognizant GenC',
    description:
      'Develop end-to-end automated test suites for web portals, validate REST endpoints, and track regressions.',
    requiredSkills: ['JavaScript', 'Testing', 'Playwright', 'REST APIs', 'Git'],
    isActive: true,
    createdAt: '2026-12-18T12:00:00.000Z',
  },
];

export const INITIAL_RESUME_SCANS = [
  {
    id: 'scan-1',
    jobRoleId: 'job-1',
    jobTitle: 'Full-Stack MERN Developer',
    company: 'Infosys FinTech Labs',
    heuristicScore: 82,
    matchedSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs'],
    missingSkills: ['Tailwind CSS'],
    feedback:
      'Strong alignment with core MERN stack requirements. Add measurable project impact metrics and highlight Tailwind CSS experience.',
    createdAt: '2026-12-16T15:30:00.000Z',
  },
  {
    id: 'scan-2',
    jobRoleId: 'job-2',
    jobTitle: 'Frontend Engineer (React)',
    company: 'Razorpay Campus',
    heuristicScore: 74,
    matchedSkills: ['React', 'JavaScript', 'Git'],
    missingSkills: ['Tailwind CSS', 'Accessibility', 'Testing'],
    feedback:
      'Good React fundamentals. Consider adding unit/integration testing projects and ARIA accessibility work to strengthen this profile.',
    createdAt: '2026-12-17T09:10:00.000Z',
  },
  {
    id: 'scan-3',
    jobRoleId: 'job-3',
    jobTitle: 'Backend Node.js Developer',
    company: 'TCS Digital',
    heuristicScore: 68,
    matchedSkills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    missingSkills: ['SQL', 'Docker'],
    feedback:
      'Solid Express and MongoDB coverage. Include relational SQL coursework and basic Docker containerization examples.',
    createdAt: '2026-12-18T14:45:00.000Z',
  },
];

export const ADMIN_BATCH_ANALYTICS = {
  totalStudents: 142,
  totalScans: 386,
  averageHeuristicScore: 71.4,
  activeJobRoles: INITIAL_JOB_ROLES.length,
  topMissingSkills: [
    { skill: 'Docker', count: 84, percentage: 59 },
    { skill: 'Testing', count: 72, percentage: 51 },
    { skill: 'CI/CD', count: 66, percentage: 46 },
    { skill: 'Accessibility', count: 53, percentage: 37 },
    { skill: 'SQL', count: 41, percentage: 29 },
  ],
};

export const MOCK_INTERVIEW_QUESTIONS = {
  'job-1': [
    'Walk me through how you would structure a MERN application for clean separation between controllers, services, and models.',
    'Why would you choose httpOnly cookies over localStorage for storing JWT tokens in a web app?',
    'How do compound indexes in MongoDB improve query performance? Give an example using ResumeScan.',
    'Explain how React Context API interacts with Axios interceptors when handling a 401 Unauthorized response.',
    'Describe a performance bottleneck you encountered in a full-stack project and how you resolved it.',
  ],
  default: [
    'Introduce yourself and highlight one technical project that best fits this role.',
    'How do you approach debugging a production issue when logs are incomplete?',
    'Explain the difference between authentication and authorization in a web application.',
    'What trade-offs do you consider when choosing between relational (SQL) and document (NoSQL) databases?',
    'Tell me about a time you collaborated with a team under a tight deadline. What did you learn?',
  ],
};
