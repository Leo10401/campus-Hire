import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getJobs } from '../services/jobService.js';
import { analyzeResume, getMyScans } from '../services/scanService.js';
import Loader from '../components/ui/Loader.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function StudentDashboard() {
  const [scans, setScans] = useState([]);
  const [scansLoading, setScansLoading] = useState(true);
  const [scansError, setScansError] = useState('');

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 4, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState('');

  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzerError, setAnalyzerError] = useState('');
  const [latestResult, setLatestResult] = useState(null);

  const loadScans = useCallback(async () => {
    setScansLoading(true);
    setScansError('');
    try {
      const data = await getMyScans();
      setScans(data.scans);
    } catch (err) {
      setScansError(err.message || 'Failed to load resume scans.');
    } finally {
      setScansLoading(false);
    }
  }, []);

  const loadJobs = useCallback(async () => {
    setJobsLoading(true);
    setJobsError('');
    try {
      const data = await getJobs({ page, limit: 4, search, sortBy });
      setJobs(data.jobs);
      setPagination(data.pagination);
      if (!selectedJobId && data.jobs.length > 0) {
        setSelectedJobId(data.jobs[0].id);
      }
    } catch (err) {
      setJobsError(err.message || 'Failed to load active job roles.');
    } finally {
      setJobsLoading(false);
    }
  }, [page, search, sortBy, selectedJobId]);

  useEffect(() => {
    loadScans();
  }, [loadScans]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const avgScore =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.heuristicScore, 0) / scans.length)
      : 0;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setAnalyzerError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.type !== 'application/pdf') {
      setAnalyzerError('Please upload a PDF file only.');
      setSelectedFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAnalyzerError('File size must be 5MB or less.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedJobId) {
      setAnalyzerError('Please select a target job role.');
      return;
    }
    setAnalyzing(true);
    setAnalyzerError('');
    try {
      const { scan } = await analyzeResume({
        jobRoleId: selectedJobId,
        fileName: selectedFile?.name || 'sample-resume.pdf',
      });
      setLatestResult(scan);
      setScans((prev) => [scan, ...prev]);
    } catch (err) {
      setAnalyzerError(err.message || 'Unable to analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-[#E6E4DD] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C25E2A]">
            Student Workspace
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#141413] sm:text-4xl">
            Readiness overview
          </h1>
          <p className="mt-1 text-sm text-[#5E5D58]">
            Explore active placement drives, run resume diagnostics, and rehearse interviews.
          </p>
        </div>
        <Link
          to="/interview"
          className="inline-flex items-center justify-center rounded-full bg-[#1E3A2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
        >
          Start mock interview
        </Link>
      </div>

      {/* KPI Strip with vertical hairline dividers */}
      <section
        aria-label="Readiness overview"
        className="grid divide-y divide-[#E6E4DD] overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div className="p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
            Total Resume Scans
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#141413]">
            {scansLoading ? '—' : scans.length}
          </p>
        </div>
        <div className="p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
            Average Heuristic Score
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1F6E4B]">
            {scansLoading ? '—' : `${avgScore}%`}
          </p>
        </div>
        <div className="p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
            Active Placement Roles
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#141413]">
            {jobsLoading ? '—' : pagination.total}
          </p>
        </div>
      </section>

      {/* Main Two-Column Workbench */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Job Roles Directory */}
        <section
          aria-labelledby="jobs-heading"
          className="space-y-5 rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="jobs-heading" className="font-serif text-xl font-medium text-[#141413]">
              Active job roles
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="job-search" className="sr-only">
                Search job roles
              </label>
              <input
                id="job-search"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search role, company, skill..."
                className="rounded-full border border-[#D4D0C5] bg-[#FBFBF9] px-4 py-1.5 text-sm text-[#141413] placeholder-[#8C8A82]"
              />
              <label htmlFor="job-sort" className="sr-only">
                Sort job roles
              </label>
              <select
                id="job-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="rounded-full border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-1.5 text-sm text-[#141413]"
              >
                <option value="createdAt">Newest first</option>
                <option value="title">Title (A–Z)</option>
                <option value="company">Company (A–Z)</option>
              </select>
            </div>
          </div>

          <ErrorBanner message={jobsError} onRetry={loadJobs} />

          {jobsLoading ? (
            <Loader variant="skeleton" rows={4} label="Loading active job roles..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No matching job roles"
              subtitle="Clear your search query to view all open campus drives."
              actionLabel={search ? 'Clear search' : undefined}
              onAction={search ? () => setSearch('') : undefined}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E4DD] text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
                      <th className="py-3 pr-4">Role &amp; Company</th>
                      <th className="py-3 pr-4">Required Skills</th>
                      <th className="py-3 text-right">Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E4DD]/70">
                    {jobs.map((job) => {
                      const isSelected = selectedJobId === job.id;
                      return (
                        <tr
                          key={job.id}
                          className={`align-top transition ${
                            isSelected ? 'bg-[#ECF5F0]/50' : 'hover:bg-[#F4F2EC]/50'
                          }`}
                        >
                          <td className="py-4 pr-4">
                            <p className="font-semibold text-[#141413]">{job.title}</p>
                            <p className="mt-0.5 text-xs text-[#5E5D58]">{job.company}</p>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              {job.requiredSkills.slice(0, 4).map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md border border-[#E6E4DD] bg-[#FBFBF9] px-2 py-0.5 text-[11px] font-medium text-[#5E5D58]"
                                >
                                  {skill}
                                </span>
                              ))}
                              {job.requiredSkills.length > 4 && (
                                <span className="rounded-md bg-[#F4F2EC] px-2 py-0.5 text-[11px] text-[#8C8A82]">
                                  +{job.requiredSkills.length - 4}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedJobId(job.id)}
                              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                                isSelected
                                  ? 'bg-[#1E3A2F] text-white'
                                  : 'border border-[#D4D0C5] bg-white text-[#141413] hover:bg-[#F4F2EC]'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[#E6E4DD] pt-4 text-xs text-[#5E5D58]">
                <span className="font-mono tabular-nums">
                  Page {pagination.page} / {pagination.totalPages} · {pagination.total} roles
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-[#D4D0C5] bg-white px-3.5 py-1.5 font-semibold text-[#141413] transition hover:bg-[#F4F2EC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="rounded-full border border-[#D4D0C5] bg-white px-3.5 py-1.5 font-semibold text-[#141413] transition hover:bg-[#F4F2EC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Resume-to-JD Heuristic Analyzer */}
        <section
          aria-labelledby="analyzer-heading"
          className="rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-4"
        >
          <h2 id="analyzer-heading" className="font-serif text-xl font-medium text-[#141413]">
            Resume-to-JD analyzer
          </h2>
          <p className="mt-2 rounded-xl border border-[#E7C2B0] bg-[#FBF1EB] px-3 py-2 text-[11px] leading-relaxed text-[#7D3512]">
            AI-generated heuristic assessment, not an official corporate ATS score.
          </p>

          <form onSubmit={handleAnalyzeSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="target-job" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                Target job role
              </label>
              <select
                id="target-job"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3 py-2 text-sm text-[#141413]"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.company}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="resume-pdf" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                Upload resume (PDF · max 5MB)
              </label>
              <input
                id="resume-pdf"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-[#D4D0C5] bg-[#FBFBF9] p-1 text-xs text-[#5E5D58] file:mr-3 file:rounded-lg file:border-0 file:bg-[#1E3A2F] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#152B22]"
              />
            </div>

            <ErrorBanner message={analyzerError} />

            <button
              type="submit"
              disabled={analyzing || jobs.length === 0}
              className="w-full rounded-full bg-[#1E3A2F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? 'Analyzing resume...' : 'Run heuristic scan'}
            </button>
          </form>

          {latestResult && (
            <div className="mt-5 space-y-3 rounded-xl border border-[#CBE2D6] bg-[#ECF5F0]/70 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F6E4B]">
                  Latest Scan Score
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[#1F6E4B]">
                  {latestResult.heuristicScore}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[#1F6E4B]"
                  style={{ width: `${latestResult.heuristicScore}%` }}
                />
              </div>
              <p className="text-xs leading-relaxed text-[#141413]">{latestResult.feedback}</p>
              <div className="space-y-1.5 text-xs">
                <p>
                  <span className="font-semibold text-[#1F6E4B]">Matched: </span>
                  <span className="text-[#5E5D58]">{latestResult.matchedSkills.join(', ')}</span>
                </p>
                {latestResult.missingSkills.length > 0 && (
                  <p>
                    <span className="font-semibold text-[#C25E2A]">Missing: </span>
                    <span className="text-[#5E5D58]">{latestResult.missingSkills.join(', ')}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recent Scans History */}
      <section aria-labelledby="scan-history-heading" className="space-y-4">
        <h2 id="scan-history-heading" className="font-serif text-2xl font-medium text-[#141413]">
          Recent scan history
        </h2>
        <ErrorBanner message={scansError} onRetry={loadScans} />

        {scansLoading ? (
          <Loader variant="skeleton" rows={3} label="Loading scan history..." />
        ) : scans.length === 0 ? (
          <EmptyState
            title="No resume scans yet"
            subtitle="Run your first Resume-to-JD heuristic scan to record results here."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {scans.slice(0, 6).map((scan) => (
              <article
                key={scan.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-5 transition hover:border-[#D4D0C5]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#141413]">{scan.jobTitle}</h3>
                      <p className="text-xs text-[#8C8A82]">{scan.company}</p>
                    </div>
                    <span className="rounded-full bg-[#ECF5F0] px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#1F6E4B]">
                      {scan.heuristicScore}%
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5E5D58]">{scan.feedback}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E6E4DD]/70 pt-3">
                  {scan.missingSkills.length > 0 ? (
                    scan.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[#E7C2B0] bg-[#FBF1EB] px-2 py-0.5 text-[11px] font-medium text-[#7D3512]"
                      >
                        Gap: {skill}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-md border border-[#CBE2D6] bg-[#ECF5F0] px-2 py-0.5 text-[11px] font-medium text-[#1F6E4B]">
                      All core skills matched
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
