import { useEffect, useState } from 'react';

const CATEGORY_COLOR = {
  Excellent: '#34d399',
  Good: '#22d3ee',
  Average: '#fbbf24',
  'At Risk': '#fb923c',
  Critical: '#f8717a',
};

export function GaugeRing({ value = 0, size = 220, category = 'Good', label = 'Predicted Score' }) {
  const [animated, setAnimated] = useState(0);
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const color = CATEGORY_COLOR[category] ?? 'var(--color-beam-blue)';

  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimated(value));
    return () => cancelAnimationFrame(t);
  }, [value]);

  const offset = circumference - (animated / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1), stroke 0.4s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-tabular text-[44px] font-bold leading-none text-ink-100">
          {Math.round(animated)}
          <span className="text-[22px] text-ink-400">%</span>
        </span>
        <span className="mt-2 text-[12px] text-ink-400">{label}</span>
        <span className="mt-2 rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ color, backgroundColor: `${color}1a` }}>
          {category}
        </span>
      </div>
    </div>
  );
}
