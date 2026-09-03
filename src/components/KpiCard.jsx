import { Users, TrendingUp, AlertTriangle, Sparkles, ArrowUp, ArrowDown } from 'lucide-react';
import { Card } from './ui/Card';
import { Sparkline } from './ui/Sparkline';
import { useCountUp } from '../hooks/useCountUp';

const ICONS = { Users, TrendingUp, AlertTriangle, Sparkles };

const SPARK_COLOR = {
  'total-students': 'var(--color-beam-blue)',
  'avg-performance': 'var(--color-beam-cyan)',
  'at-risk': 'var(--color-signal-amber)',
  accuracy: 'var(--color-signal-green)',
};

export function KpiCard({ kpi }) {
  const Icon = ICONS[kpi.icon];
  const animatedValue = useCountUp(kpi.value, 1000);
  const isPositiveTrend = kpi.good ? kpi.direction === 'down' : kpi.direction === 'up';

  return (
    <Card className="group relative overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] text-ink-400">{kpi.label}</p>
          <p className="mt-2 font-display font-tabular text-[30px] font-bold leading-none text-ink-100">
            {kpi.value % 1 !== 0 ? animatedValue.toFixed(1) : Math.round(animatedValue).toLocaleString()}
            {kpi.suffix ?? ''}
          </p>
        </div>
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-white/[0.05]">
          <Icon size={16} className="text-beam-cyan" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <span
          className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11.5px] font-medium ${
            isPositiveTrend ? 'bg-signal-green/10 text-signal-green' : 'bg-signal-red/10 text-signal-red'
          }`}
        >
          {kpi.direction === 'up' ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
          {Math.abs(kpi.delta)}%
        </span>
        <span className="text-[11.5px] text-ink-500">vs last period</span>
      </div>

      <div className="mt-3 -mx-1">
        <Sparkline data={kpi.spark} color={SPARK_COLOR[kpi.id]} />
      </div>
    </Card>
  );
}
