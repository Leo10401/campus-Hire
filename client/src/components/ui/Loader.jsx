/**
 * Accessible kinetic loading indicator supporting kinetic bars and skeleton variants.
 */
const BARS = [
  { delay: '0ms', color: 'bg-[#1E3A2F]' },
  { delay: '110ms', color: 'bg-[#1E3A2F]' },
  { delay: '220ms', color: 'bg-[#1F6E4B]' },
  { delay: '330ms', color: 'bg-[#C25E2A]' },
  { delay: '440ms', color: 'bg-[#1E3A2F]' },
];

export default function Loader({
  label = 'Loading...',
  variant = 'kinetic',
  rows = 3,
  className = '',
}) {
  if (variant === 'skeleton') {
    return (
      <div
        role="status"
        aria-label={label}
        aria-live="polite"
        className={`space-y-3 ${className}`}
      >
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-12 w-full animate-pulse rounded-xl border border-[#E6E4DD] bg-[#F4F2EC]"
          />
        ))}
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3.5 py-10 ${className}`}
    >
      <div className="flex h-8 items-end gap-1.5" aria-hidden="true">
        {BARS.map((bar, idx) => (
          <span
            key={idx}
            className={`animate-kinetic-bar h-full w-1.5 rounded-full ${bar.color}`}
            style={{ animationDelay: bar.delay }}
          />
        ))}
      </div>
      <span className="font-mono text-xs font-medium tracking-wide text-[#5E5D58]">
        {label}
      </span>
    </div>
  );
}
