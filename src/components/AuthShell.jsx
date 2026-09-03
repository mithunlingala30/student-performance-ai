import { Link } from 'react-router-dom';
import { Radar, BrainCircuit, ShieldCheck, LineChart } from 'lucide-react';

export function AuthShell({ children }) {
  return (
    <div className="grid min-h-screen bg-navy-950 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-navy-900 to-navy-950 p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-beam-violet/15 blur-[110px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-[360px] w-[360px] rounded-full bg-beam-blue/15 blur-[110px]" />

        <Link to="/" className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-beam-blue to-beam-violet">
            <Radar size={16} className="text-white" />
          </div>
          <span className="font-display text-[15px] font-semibold text-ink-100">Prognosis</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[30px] font-semibold leading-tight text-ink-100">
            One platform to see every student clearly.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-ink-400">
            Attendance, marks, assignments, and study habits — synthesized into a single, explainable prediction for
            every student you support.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: BrainCircuit, text: 'Predictions rebuilt automatically as new data arrives' },
              { icon: ShieldCheck, text: 'Risk flags with confidence scores, not guesswork' },
              { icon: LineChart, text: 'Department and cohort trends at a glance' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-[13.5px] text-ink-300">
                <div className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-white/[0.05]">
                  <Icon size={15} className="text-beam-cyan" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[12px] text-ink-500">Trusted by academic teams to act earlier, with evidence.</p>
      </div>

      <div className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
