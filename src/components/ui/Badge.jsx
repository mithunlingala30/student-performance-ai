import clsx from 'clsx';

const TONE_STYLES = {
  green: 'bg-signal-green/10 text-signal-green border-signal-green/25',
  cyan: 'bg-beam-cyan/10 text-beam-cyan border-beam-cyan/25',
  amber: 'bg-signal-amber/10 text-signal-amber border-signal-amber/25',
  red: 'bg-signal-red/10 text-signal-red border-signal-red/25',
  violet: 'bg-beam-violet/10 text-beam-violet border-beam-violet/25',
  slate: 'bg-white/[0.04] text-ink-300 border-white/10',
  critical: 'bg-signal-red text-navy-950 border-signal-red font-semibold',
};

export const RISK_TONE = {
  'Low Risk': 'green',
  'Medium Risk': 'amber',
  'High Risk': 'red',
  Critical: 'critical',
};

export function Badge({ tone = 'slate', children, dot = true, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium',
        TONE_STYLES[tone],
        className
      )}
    >
      {dot && (
        <span
          className={clsx('h-1.5 w-1.5 rounded-full', {
            'bg-signal-green': tone === 'green',
            'bg-beam-cyan': tone === 'cyan',
            'bg-signal-amber': tone === 'amber',
            'bg-signal-red': tone === 'red',
            'bg-beam-violet': tone === 'violet',
            'bg-ink-400': tone === 'slate',
            'bg-navy-950 animate-pulse': tone === 'critical',
          })}
        />
      )}
      {children}
    </span>
  );
}

export function RiskBadge({ level }) {
  const tone = RISK_TONE[level] ?? 'slate';
  return <Badge tone={tone}>{level}</Badge>;
}
