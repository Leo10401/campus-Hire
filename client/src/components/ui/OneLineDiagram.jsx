import { useEffect, useRef, useState } from 'react';

const STEPS = [
  { id: '01', label: 'Resume PDF', detail: 'Parse structure & skills', x: 90 },
  { id: '02', label: 'Heuristic Gap', detail: 'Map against target JD', x: 310 },
  { id: '03', label: 'AI Interview', detail: '5-turn technical studio', x: 530 },
  { id: '04', label: 'Placement Ready', detail: 'Scored cohort rubric', x: 750 },
];

export default function OneLineDiagram() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0.2);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setProgress(1);
      return undefined;
    }

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.85 - rect.top) / (vh * 0.65);
      setProgress(Math.max(0.08, Math.min(1, raw)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalLength = 820;
  const dashOffset = totalLength * (1 - progress);
  const activeIndex = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));

  return (
    <section
      ref={sectionRef}
      aria-label="CampusHire AI continuous one-line workflow"
      className="border-t border-[#E6E4DD] py-16 lg:py-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-[#141413] sm:text-4xl">
            One continuous readiness loop
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5E5D58]">
            A single unbroken thread from resume diagnostics to live AI interview calibration.
          </p>
        </div>

        {/* Kinetic scroll-linked loader pill */}
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#E6E4DD]">
            <div
              className="h-full rounded-full bg-[#1E3A2F] transition-[width] duration-100 ease-out"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <span className="font-mono text-xs tabular-nums text-[#5E5D58]">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>

      {/* Frameless architectural single-line SVG */}
      <div className="overflow-x-auto pb-2">
        <svg
          viewBox="0 0 840 130"
          className="h-auto min-w-[660px] w-full"
          role="img"
          aria-label="Single-line diagram connecting Resume PDF, Heuristic Gap, AI Interview, and Placement Ready"
        >
          {/* Hairline base track */}
          <path
            d="M 40 46 L 90 46 L 155 46 L 175 26 L 245 26 L 265 46 L 310 46 L 375 46 L 395 66 L 465 66 L 485 46 L 530 46 L 595 46 L 615 26 L 685 26 L 705 46 L 800 46"
            fill="none"
            stroke="#E6E4DD"
            strokeWidth="1.5"
          />

          {/* Scroll-drawn single continuous stroke */}
          <path
            d="M 40 46 L 90 46 L 155 46 L 175 26 L 245 26 L 265 46 L 310 46 L 375 46 L 395 66 L 465 66 L 485 46 L 530 46 L 595 46 L 615 26 L 685 26 L 705 46 L 800 46"
            fill="none"
            stroke="#1E3A2F"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLength}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 100ms linear' }}
          />

          {STEPS.map((step, idx) => {
            const reached = idx <= activeIndex;
            const isCurrent = idx === activeIndex && progress < 1;
            return (
              <g key={step.id} transform={`translate(${step.x}, 46)`}>
                {isCurrent && (
                  <circle
                    r="14"
                    fill="none"
                    stroke="#C25E2A"
                    strokeWidth="1.25"
                    opacity="0.45"
                    className="animate-ping"
                  />
                )}
                <circle
                  r="6.5"
                  fill={reached ? '#1E3A2F' : '#FBFBF9'}
                  stroke={reached ? '#1E3A2F' : '#D4D0C5'}
                  strokeWidth="2"
                />
                <text
                  y="34"
                  textAnchor="middle"
                  className={`text-[13px] font-semibold transition-colors ${
                    reached ? 'fill-[#141413]' : 'fill-[#8C8A82]'
                  }`}
                >
                  {step.label}
                </text>
                <text
                  y="52"
                  textAnchor="middle"
                  className="fill-[#5E5D58] text-[11px]"
                >
                  {step.detail}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
