import { useCallback, useEffect, useState } from 'react';
import { createJobRole, getJobs } from '../services/jobService.js';
import { getAdminAnalytics } from '../services/scanService.js';
import Loader from '../components/ui/Loader.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, jobsRes] = await Promise.all([
        getAdminAnalytics(),
        getJobs({ page: 1, limit: 20, sortBy: 'createdAt' }),
      ]);
      setAnalytics(analyticsRes.analytics);
      setJobs(jobsRes.jobs);
    } catch (err) {
      setError(err.message || 'Failed to load placement analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const requiredSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || !company.trim() || !description.trim() || requiredSkills.length === 0) {
      setFormError('Please fill in all fields and provide at least one required skill.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const { job } = await createJobRole({
        title,
        company,
        description,
        requiredSkills,
      });
      setJobs((prev) => [job, ...prev]);
      setAnalytics((prev) =>
        prev ? { ...prev, activeJobRoles: prev.activeJobRoles + 1 } : prev
      );
      setTitle('');
      setCompany('');
      setDescription('');
      setSkillsInput('');
      setShowModal(false);
      setSuccessMsg(`Published "${job.title}" at ${job.company}.`);
    } catch (err) {
      setFormError(err.message || 'Failed to create job role.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Loader label="Loading placement cell analytics..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-[#E6E4DD] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C25E2A]">
            Training &amp; Placement Cell
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#141413] sm:text-4xl">
            Cohort readiness portal
          </h1>
          <p className="mt-1 text-sm text-[#5E5D58]">
            Publish active campus drives and monitor aggregate skill gaps across students.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSuccessMsg('');
            setShowModal(true);
          }}
          className="inline-flex items-center justify-center rounded-full bg-[#1E3A2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
        >
          + Publish job role
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadDashboard} />

      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-[#CBE2D6] bg-[#ECF5F0] px-4 py-3 text-sm font-medium text-[#1F6E4B]"
        >
          {successMsg}
        </div>
      )}

      {/* KPI Strip */}
      {analytics && (
        <section
          aria-label="Batch readiness metrics"
          className="grid divide-y divide-[#E6E4DD] overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0"
        >
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
              Total Students
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#141413]">
              {analytics.totalStudents}
            </p>
          </div>
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
              Total Scans
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#141413]">
              {analytics.totalScans}
            </p>
          </div>
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
              Avg Heuristic Score
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1F6E4B]">
              {analytics.averageHeuristicScore}%
            </p>
          </div>
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
              Active Job Roles
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#C25E2A]">
              {jobs.length}
            </p>
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Skill-Gap Breakdown */}
        {analytics && (
          <section
            aria-labelledby="skill-gap-heading"
            className="rounded-2xl border border-[#E6E4DD] bg-white p-6"
          >
            <h2 id="skill-gap-heading" className="font-serif text-xl font-medium text-[#141413]">
              Top missing skills across batch
            </h2>
            <p className="mt-1 text-xs text-[#5E5D58]">
              Share of scanned student resumes missing each required competency.
            </p>
            <div className="mt-6 space-y-5">
              {analytics.topMissingSkills.map((item) => (
                <div key={item.skill}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#141413]">{item.skill}</span>
                    <span className="font-mono text-xs tabular-nums text-[#5E5D58]">
                      {item.count} students · {item.percentage}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F4F2EC]">
                    <div
                      className="h-full rounded-full bg-[#C25E2A]"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Published Roles */}
        <section
          aria-labelledby="published-jobs-heading"
          className="rounded-2xl border border-[#E6E4DD] bg-white p-6"
        >
          <h2 id="published-jobs-heading" className="font-serif text-xl font-medium text-[#141413]">
            Published job roles
          </h2>
          <div className="mt-4 max-h-96 divide-y divide-[#E6E4DD] overflow-y-auto pr-1">
            {jobs.map((job) => (
              <article key={job.id} className="py-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141413]">{job.title}</h3>
                    <p className="text-xs text-[#5E5D58]">{job.company}</p>
                  </div>
                  <span className="rounded-full bg-[#ECF5F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#1F6E4B]">
                    Active
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#E6E4DD] bg-[#FBFBF9] px-2 py-0.5 text-[11px] text-[#5E5D58]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Job Role Creation Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-job-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E6E4DD] bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 id="create-job-modal-title" className="font-serif text-2xl font-medium text-[#141413]">
                Publish new job role
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1.5 text-[#8C8A82] hover:bg-[#F4F2EC] hover:text-[#141413]"
              >
                ✕
              </button>
            </div>

            <ErrorBanner message={formError} className="mt-4" />

            <form onSubmit={handleCreateJob} className="mt-5 space-y-4">
              <div>
                <label htmlFor="new-job-title" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                  Job title
                </label>
                <input
                  id="new-job-title"
                  type="text"
                  aria-required="true"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Graduate Software Engineer"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2 text-sm text-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="new-job-company" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                  Company
                </label>
                <input
                  id="new-job-company"
                  type="text"
                  aria-required="true"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Tech Mahindra"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2 text-sm text-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="new-job-skills" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                  Required skills (comma-separated)
                </label>
                <input
                  id="new-job-skills"
                  type="text"
                  aria-required="true"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="React, Node.js, MongoDB, Docker"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2 text-sm text-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="new-job-desc" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                  Job description
                </label>
                <textarea
                  id="new-job-desc"
                  rows={3}
                  aria-required="true"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief overview of responsibilities and eligibility..."
                  className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2 text-sm text-[#141413]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-full border border-[#D4D0C5] bg-white px-5 py-2 text-sm font-semibold text-[#141413] hover:bg-[#F4F2EC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#1E3A2F] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:opacity-50"
                >
                  {submitting ? 'Publishing...' : 'Publish role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
