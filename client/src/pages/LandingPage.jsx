import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ThreeHeroCanvas from '../components/ui/ThreeHeroCanvas.jsx';
import OneLineDiagram from '../components/ui/OneLineDiagram.jsx';
import KineticScrollBar from '../components/ui/KineticScrollBar.jsx';
import BlurText from '../components/ui/BlurText.jsx';
import CountUp from '../components/ui/CountUp.jsx';
import SpotlightCard from '../components/ui/SpotlightCard.jsx';

const PILLARS = [
  {
    index: '01',
    role: 'Students',
    title: 'Heuristic Resume-to-JD Analysis',
    description:
      'Upload a PDF resume against any active placement drive to surface matched competencies, missing keywords, and specific bullet-point feedback.',
  },
  {
    index: '02',
    role: 'Students',
    title: 'Role-Specific Mock Interviews',
    description:
      'Rehearse in a calm, five-turn technical interview studio tailored to the target job description with immediate rubric-based guidance.',
  },
  {
    index: '03',
    role: 'T&P Officers',
    title: 'Batch-Wide Readiness Intelligence',
    description:
      'Publish campus job roles, track average heuristic alignment, and pinpoint recurring technical skill gaps across the graduating cohort.',
  },
];

export default function LandingPage() {
  const { user, loginAsDemoRole } = useAuth();
  const [health, setHealth] = useState({ status: 'checking' });

  useEffect(() => {
    let active = true;
    api
      .get('/health')
      .then((res) => {
        if (!active) return;
        setHealth({ status: res.data?.status === 'ok' ? 'online' : 'degraded' });
      })
      .catch(() => {
        if (!active) return;
        setHealth({ status: 'offline' });
      });

    return () => {
      active = false;
    };
  }, []);

  const isOnline = health.status === 'online';
  const isChecking = health.status === 'checking';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <KineticScrollBar />
      {/* Asymmetric Editorial Hero with ambient Three.js canvas */}
      <section className="relative grid items-center gap-12 py-14 lg:grid-cols-12 lg:py-22">
        <ThreeHeroCanvas />
        <div className="lg:col-span-7">
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-[#E6E4DD] bg-white px-3 py-1 text-xs font-medium text-[#5E5D58] shadow-xs"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnline
                  ? 'bg-[#1F6E4B]'
                  : isChecking
                    ? 'animate-pulse bg-[#C25E2A]'
                    : 'bg-[#C25E2A]'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px]">
              {isOnline
                ? 'API /health · connected'
                : isChecking
                  ? 'API /health · checking'
                  : 'API /health · mock mode'}
            </span>
          </div>

          <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#141413] sm:text-5xl lg:text-[58px]">
            <BlurText text="Prepare with clarity." />
            <br />
            <BlurText
              text="Interview with poise."
              initialDelay={0.2}
              className="italic text-[#1E3A2F]"
            />
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5E5D58] sm:text-lg">
            CampusHire AI is the placement readiness workbench for MCA and B.Tech cohorts—pairing
            structured resume-to-JD diagnostics with realistic technical mock interviews.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/student'}
                className="inline-flex items-center justify-center rounded-full bg-[#1E3A2F] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#152B22]"
              >
                Open {user.role === 'admin' ? 'Placement Cell' : 'Student Workspace'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full bg-[#1E3A2F] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#152B22]"
                >
                  Sign in to workspace
                </Link>
                <Link
                  to="/student"
                  onClick={() => loginAsDemoRole('student')}
                  className="inline-flex items-center justify-center rounded-full border border-[#D4D0C5] bg-white px-6 py-3 text-sm font-semibold text-[#141413] transition hover:bg-[#F4F2EC]"
                >
                  Explore Student Demo
                </Link>
              </>
            )}
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-[#E6E4DD] pt-6">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8C8A82]">
                Cohort
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#141413]">
                <CountUp to={142} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8C8A82]">
                Scans Run
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#141413]">
                <CountUp to={386} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8C8A82]">
                Avg Match
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1F6E4B]">
                <CountUp to={71.4} decimals={1} suffix="%" />
              </dd>
            </div>
          </dl>
        </div>

        {/* Editorial Sample Artifact Card */}
        <div className="lg:col-span-5">
          <SpotlightCard className="rounded-2xl border border-[#E6E4DD] bg-white shadow-[0_20px_50px_-24px_rgba(20,20,19,0.18)]">
            <div className="flex items-center justify-between border-b border-[#E6E4DD] bg-[#F4F2EC]/60 px-5 py-3">
              <span className="font-mono text-[11px] font-medium text-[#5E5D58]">
                heuristic-report · sample.pdf
              </span>
              <span className="rounded-full bg-[#ECF5F0] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1F6E4B]">
                82% match
              </span>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8A82]">
                  Target Role
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-[#141413]">
                  Full-Stack MERN Developer
                </p>
                <p className="text-xs text-[#5E5D58]">Infosys FinTech Labs</p>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4F2EC]">
                <div className="h-full w-[82%] rounded-full bg-[#1E3A2F]" />
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#1F6E4B]">Matched Skills</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['React', 'Node.js', 'Express', 'MongoDB'].map((skill) => (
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
                  <p className="font-semibold text-[#C25E2A]">Skill Gaps</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['Tailwind CSS', 'Docker'].map((skill) => (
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

              <p className="border-t border-[#E6E4DD] pt-4 text-xs leading-relaxed text-[#5E5D58]">
                &ldquo;Strong alignment across core backend and React requirements. Quantify
                latency or throughput gains in your project bullets before the drive.&rdquo;
              </p>
            </div>
          </SpotlightCard>
        </div>
      </section>

      <OneLineDiagram />

      {/* Three Editorial Pillars */}
      <section
        aria-labelledby="pillars-heading"
        className="border-t border-[#E6E4DD] py-16 lg:py-20"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C25E2A]">
              Workflow
            </p>
            <h2
              id="pillars-heading"
              className="mt-2 font-serif text-3xl font-medium text-[#141413] sm:text-4xl"
            >
              Designed for both sides of campus hiring
            </h2>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col justify-between border-t border-[#141413]/15 pt-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[#8C8A82]">
                    {pillar.index}
                  </span>
                  <span className="rounded-full bg-[#F4F2EC] px-2.5 py-0.5 text-[11px] font-medium text-[#5E5D58]">
                    {pillar.role}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-medium text-[#141413]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5E5D58]">
                  {pillar.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
