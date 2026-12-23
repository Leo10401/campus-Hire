/**
 * Accessible error alert banner with optional retry trigger.
 */
export default function ErrorBanner({
  title = 'Unable to complete request',
  message,
  onRetry,
  className = '',
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex flex-col gap-3 rounded-xl border border-[#E7C2B0] bg-[#FBF1EB] p-4 text-[#7D3512] sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-3">
        <svg
          className="mt-0.5 h-4 w-4 shrink-0 text-[#C25E2A]"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clipRule="evenodd"
          />
        </svg>
        <div>
          <p className="text-sm font-semibold text-[#5C2409]">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#7D3512]">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 self-start rounded-lg border border-[#D9A78E] bg-white px-3 py-1.5 text-xs font-semibold text-[#7D3512] transition hover:bg-[#FBF1EB] sm:self-center"
        >
          Try again
        </button>
      )}
    </div>
  );
}
