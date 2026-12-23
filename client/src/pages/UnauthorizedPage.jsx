import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-10 shadow-[0_16px_40px_-24px_rgba(20,20,19,0.14)]">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C25E2A]">
          HTTP 403 · Forbidden
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#141413]">
          Access restricted
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5E5D58]">
          Your current workspace role does not have permission to view this page. Switch roles
          using the preview selector in the navigation bar or return to the overview.
        </p>
        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="rounded-full bg-[#1E3A2F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
          >
            Return to overview
          </Link>
        </div>
      </div>
    </div>
  );
}
