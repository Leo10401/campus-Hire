import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { createOrder, verifyPayment } from '../services/paymentService.js';
import { INITIAL_JOB_ROLES } from '../services/mockData.js';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';

export default function ResumeScannerPage() {
  const { user, refreshUser } = useAuth();
  const [selectedJobId, setSelectedJobId] = useState(INITIAL_JOB_ROLES[0].id);
  const [resumeFile, setResumeFile] = useState(null);
  const [usePremium, setUsePremium] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState(null);

  const credits = user?.premiumScanCredits ?? 0;
  const selectedJob =
    INITIAL_JOB_ROLES.find((j) => j.id === selectedJobId) || INITIAL_JOB_ROLES[0];

  const handleBuyPremium = async () => {
    setError('');
    setNotice('');
    if (!window.Razorpay) {
      setError('Razorpay checkout script is not loaded. Please refresh and try again.');
      return;
    }

    setPurchasing(true);
    try {
      const order = await createOrder();
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'CampusHire AI',
        description: 'Premium Resume Deep Scan Credit',
        order_id: order.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#1E3A2F' },
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshUser();
            setUsePremium(true);
            setNotice('Payment verified! Premium scan credit added to your account.');
          } catch (err) {
            setError(err.message || 'Payment verification failed.');
          } finally {
            setPurchasing(false);
          }
        },
        modal: {
          ondismiss: () => setPurchasing(false),
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message || 'Could not initiate payment. Please sign in with a real account.');
      setPurchasing(false);
    }
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setError('Please select a PDF resume file to scan.');
      return;
    }

    setError('');
    setNotice('');
    setScanning(true);

    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('jobRoleId', selectedJob.id);
      formData.append('jobTitle', selectedJob.title);
      formData.append('company', selectedJob.company);
      formData.append('requiredSkills', JSON.stringify(selectedJob.requiredSkills || []));
      formData.append('jobDescription', selectedJob.description || '');
      formData.append('scanType', usePremium && credits > 0 ? 'premium' : 'free');

      const { data } = await api.post('/scans', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(data.scan);
      if (usePremium) {
        await refreshUser();
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze resume.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E4DD] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C25E2A]">
            Resume-to-JD Analyzer
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium text-[#141413]">
            Heuristic Resume Scanner
          </h1>
          <p className="mt-1 text-sm text-[#5E5D58]">
            AI-generated heuristic assessment, not an official corporate ATS score.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className="rounded-full border border-[#CBE2D6] bg-[#ECF5F0] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#1F6E4B]"
            data-testid="credits-badge"
          >
            Premium Credits: {credits}
          </span>
          <button
            type="button"
            onClick={handleBuyPremium}
            disabled={purchasing}
            className="rounded-full bg-[#1E3A2F] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#152B22] disabled:opacity-60"
          >
            {purchasing ? 'Opening Checkout...' : 'Buy Premium Scan (₹99)'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <ErrorBanner message={error} />
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-[#CBE2D6] bg-[#ECF5F0] px-4 py-3 text-sm font-medium text-[#1F6E4B]"
        >
          {notice}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleScan}
          className="space-y-5 rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-5"
        >
          <div>
            <label
              htmlFor="scanner-job-role"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5E5D58]"
            >
              Target Job Role
            </label>
            <select
              id="scanner-job-role"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm font-medium text-[#141413]"
            >
              {INITIAL_JOB_ROLES.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="scanner-resume-file"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5E5D58]"
            >
              Upload Resume (PDF, max 5MB)
            </label>
            <input
              id="scanner-resume-file"
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="mt-2 block w-full text-xs text-[#5E5D58] file:mr-3 file:rounded-full file:border-0 file:bg-[#ECF5F0] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#1F6E4B] hover:file:bg-[#DCEEE4]"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-[#E6E4DD] bg-[#FBFBF9] p-3.5 text-xs">
            <input
              type="checkbox"
              checked={usePremium && credits > 0}
              disabled={credits <= 0}
              onChange={(e) => setUsePremium(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#D4D0C5] text-[#1E3A2F]"
            />
            <div>
              <span className="font-semibold text-[#141413]">
                Run Premium Deep Scan (uses 1 credit)
              </span>
              <p className="mt-0.5 text-[#5E5D58]">
                {credits > 0
                  ? 'Includes ATS keyword density breakdown and tailored bullet rewrites.'
                  : 'Purchase a ₹99 credit above to unlock deep ATS keyword & bullet rewrites.'}
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={scanning}
            className="w-full rounded-full bg-[#1E3A2F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:opacity-60"
          >
            {scanning ? 'Analyzing Resume...' : 'Run Heuristic Scan'}
          </button>
        </form>

        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <p className="font-serif text-lg font-medium text-[#141413]">
                Ready to evaluate your resume
              </p>
              <p className="mt-1 max-w-sm text-sm text-[#5E5D58]">
                Select a target role and upload your PDF resume to view matched skills, gaps, and
                tailored suggestions.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-4">
                <div>
                  <span className="rounded-full bg-[#F4F2EC] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#5E5D58]">
                    {result.scanType === 'premium' ? 'Premium Deep Scan' : 'Standard Heuristic Scan'}
                  </span>
                  <h2 className="mt-2 font-serif text-xl font-medium text-[#141413]">
                    {result.jobTitle} · {result.company}
                  </h2>
                </div>
                <span className="rounded-full bg-[#ECF5F0] px-3.5 py-1 font-mono text-sm font-semibold text-[#1F6E4B]">
                  {result.heuristicScore}% match
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div>
                  <p className="font-semibold text-[#1F6E4B]">Matched Skills</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[#CBE2D6] bg-[#ECF5F0] px-2 py-0.5 font-medium text-[#1F6E4B]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-[#C25E2A]">Missing Skills</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[#E7C2B0] bg-[#FBF1EB] px-2 py-0.5 font-medium text-[#7D3512]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="border-t border-[#E6E4DD] pt-4 text-sm leading-relaxed text-[#5E5D58]">
                {result.feedback}
              </p>

              {result.atsBreakdown && (
                <div className="rounded-xl border border-[#CBE2D6] bg-[#ECF5F0]/50 p-4 text-xs">
                  <p className="font-semibold text-[#1E3A2F]">
                    Premium ATS Breakdown ({result.atsBreakdown.keywordDensity})
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[#141413]">
                    {result.atsBreakdown.rewrittenBullets?.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
