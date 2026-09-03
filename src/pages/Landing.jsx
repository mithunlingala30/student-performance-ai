import { Link } from 'react-router-dom';
import { ArrowRight, Radar, TrendingUp, ShieldAlert, Sparkles, BrainCircuit, Database, Lock, LineChart } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis } from 'recharts';

const HERO_TREND = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((m, i) => ({
  label: m,
  actual: 66 + Math.round(Math.sin(i / 1.7) * 5 + i * 1.1),
  predicted: 68 + Math.round(Math.sin(i / 1.7 + 0.3) * 5 + i * 1.2),
}));

const HERO_DISTRIBUTION = [
  { name: 'Excellent', value: 312, color: 'var(--color-signal-green)' },
  { name: 'Good', value: 486, color: 'var(--color-beam-cyan)' },
  { name: 'Average', value: 364, color: 'var(--color-signal-amber)' },
  { name: 'At Risk', value: 86, color: 'var(--color-signal-red)' },
];

const TECH = [
  { icon: BrainCircuit, label: 'Machine Learning' },
  { icon: LineChart, label: 'Predictive Analytics' },
  { icon: Sparkles, label: 'Artificial Intelligence' },
  { icon: Database, label: 'Data Visualization' },
  { icon: Lock, label: 'Secure Cloud Infrastructure' },
];

export function Landing() {
  const trend = HERO_TREND;

  return (
    <div className="min-h-screen bg-navy-950 text-ink-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-beam-violet/10 blur-[120px]" />
        <div className="absolute top-96 right-0 h-[400px] w-[500px] rounded-full bg-beam-blue/10 blur-[120px]" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-beam-blue to-beam-violet">
            <Radar size={16} className="text-white" />
          </div>
          <span className="font-display text-[15px] font-semibold">Prognosis</span>
        </div>
        <nav className="hidden items-center gap-8 text-[13.5px] text-ink-400 md:flex">
          <a href="#capabilities" className="hover:text-ink-100">Capabilities</a>
          <a href="#technology" className="hover:text-ink-100">Technology</a>
          <Link to="/login" className="hover:text-ink-100">Sign in</Link>
        </nav>
        <Link
          to="/register"
          className="rounded-[10px] bg-gradient-to-r from-beam-blue to-beam-violet px-4 py-2 text-[13.5px] font-medium text-white hover:brightness-110"
        >
          Get Started
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl gap-14 px-6 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div className="animate-rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[12.5px] text-ink-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-beam-cyan opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-beam-cyan" />
            </span>
            Live model — 94.2% prediction accuracy
          </div>

          <h1 className="mt-6 font-display text-[44px] font-semibold leading-[1.08] tracking-tight sm:text-[56px]">
            Predict student performance.
            <br />
            Improve academic outcomes.
          </h1>

          <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-ink-400">
            An AI-powered academic intelligence platform that predicts student performance, identifies learning
            risks, and helps educators take action before students fall behind.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-beam-blue to-beam-violet px-5 py-3 text-[14px] font-medium text-white hover:brightness-110"
            >
              Get Started <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 rounded-[10px] border border-white/10 bg-white/[0.03] px-5 py-3 text-[14px] font-medium text-ink-100 hover:bg-white/[0.06]"
            >
              Explore AI Insights
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-8 text-[13px] text-ink-500">
            <div>
              <p className="font-display text-[20px] font-semibold text-ink-100">1,248</p>
              Students tracked
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-display text-[20px] font-semibold text-ink-100">86</p>
              At-risk flagged early
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-display text-[20px] font-semibold text-ink-100">94.2%</p>
              Prediction accuracy
            </div>
          </div>
        </div>

        {/* Hero visual: dashboard preview */}
        <div className="relative animate-rise [animation-delay:150ms]">
          <div className="glass relative overflow-hidden rounded-2xl border border-white/10 p-5 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden">
              <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-beam-cyan to-transparent animate-beam" />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-[12.5px] text-ink-400">Cohort overview</p>
              <span className="rounded-full bg-signal-green/10 px-2 py-0.5 text-[11px] text-signal-green">Live</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5">
                <p className="text-[11.5px] text-ink-500">Avg. performance</p>
                <p className="mt-1 font-display text-[24px] font-semibold text-ink-100">78.6%</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5">
                <p className="text-[11.5px] text-ink-500">AI prediction confidence</p>
                <p className="mt-1 font-display text-[24px] font-semibold text-beam-cyan">94.2%</p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5">
              <p className="text-[11.5px] text-ink-500">Performance trend</p>
              <div className="mt-1 h-28">
                <ResponsiveContainer>
                  <AreaChart data={trend} margin={{ left: -20, right: 0, top: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b6ff5" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#3b6ff5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" hide />
                    <Area type="monotone" dataKey="predicted" stroke="#8f5cf6" strokeWidth={2} fill="none" />
                    <Area type="monotone" dataKey="actual" stroke="#3b6ff5" strokeWidth={2} fill="url(#heroFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-signal-red/20 bg-signal-red/[0.06] p-3.5">
                <div className="flex items-center gap-1.5 text-signal-red">
                  <ShieldAlert size={13} />
                  <p className="text-[11.5px]">Risk distribution</p>
                </div>
                <div className="mt-2 flex gap-1">
                  {HERO_DISTRIBUTION.map((d) => (
                    <div key={d.name} className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: d.color }} />
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5">
                <div className="flex items-center gap-1.5 text-beam-cyan">
                  <TrendingUp size={13} />
                  <p className="text-[11.5px] text-ink-400">AI recommendation</p>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-snug text-ink-300">
                  Prioritize 23 students for intervention this week.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology / trust section */}
      <section id="technology" className="relative z-10 border-t border-white/[0.06] py-12">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-[13px] text-ink-500">Powered by</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            {TECH.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-ink-400">
                <Icon size={16} className="text-ink-500" />
                <span className="text-[13.5px]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="capabilities" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <h2 className="font-display text-[28px] font-semibold">Built for how faculty actually intervene</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: BrainCircuit,
              title: 'Explainable predictions',
              body: 'Every score comes with the factors behind it — attendance, marks, and study patterns — so recommendations are easy to trust and act on.',
            },
            {
              icon: ShieldAlert,
              title: 'Early risk detection',
              body: 'Students drifting toward risk are flagged before mid-terms, not after, with a confidence score attached to every alert.',
            },
            {
              icon: Sparkles,
              title: 'An assistant that knows your cohort',
              body: 'Ask plain-language questions about any student, section, or department and get grounded, current answers.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-white/[0.06] bg-navy-850/60 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/[0.05]">
                <Icon size={18} className="text-beam-cyan" />
              </div>
              <h3 className="mt-4 font-display text-[16px] font-semibold text-ink-100">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/[0.06] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-[12.5px] text-ink-500 sm:flex-row">
          <span>© {new Date().getFullYear()} Prognosis Academic Intelligence</span>
          <span>Built for faculty, students, and administrators</span>
        </div>
      </footer>
    </div>
  );
}
