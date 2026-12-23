/**
 * Clean empty state view with optional primary action button.
 */
export default function EmptyState({
  title = 'Nothing to show yet',
  subtitle = 'Try adjusting your filters or check back later.',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4D0C5] bg-[#F4F2EC]/50 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6E4DD] bg-white text-[#8C8A82]">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z"
          />
        </svg>
      </div>
      <h3 className="text-sm font-semibold text-[#141413]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5E5D58]">{subtitle}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-lg bg-[#1E3A2F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#152B22]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
