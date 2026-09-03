import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

export function Sparkline({ data, color = 'var(--color-beam-blue)', height = 40 }) {
  const points = data.map((v, i) => ({ i, v }));
  const gradientId = `spark-${color.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={points} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${gradientId})`} isAnimationActive />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
