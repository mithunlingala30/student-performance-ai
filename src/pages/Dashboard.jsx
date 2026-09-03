import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowUpRight, Sparkles, Database, Loader2 } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { KpiCard } from '../components/KpiCard';
import { useAuth } from '../context/AuthContext';
import { fetchDashboardKpis, fetchPerformanceTrend, fetchAtRiskStudents } from '../services/api';

const RANGES = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'semester', label: 'Semester' },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[10px] border border-white/10 bg-navy-900 px-3 py-2 text-[12px] shadow-xl">
      <p className="mb-1 text-ink-500">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-mono">{p.value}%</span>
        </p>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { userProfile } = useAuth();
  const [range, setRange] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [atRiskList, setAtRiskList] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const [kpiRes, trendRes, atRiskRes] = await Promise.all([
          fetchDashboardKpis(),
          fetchPerformanceTrend(range),
          fetchAtRiskStudents(),
        ]);
        if (mounted) {
          setKpis(kpiRes.data || []);
          setTrendData(trendRes.data || []);
          setAtRiskList(atRiskRes.data || []);
        }
      } catch (err) {
        console.error('Error loading dashboard data from Firestore:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, [range]);

  const userName = userProfile?.name ? userProfile.name.replace('Dr. ', '') : 'Student';

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[26px] font-semibold text-ink-100">
              Good morning, {userName} 👋
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={12} /> Live Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">Here's your live academic performance overview from Cloud Firestore.</p>
        </div>
        <Link
          to="/app/prediction"
          className="flex items-center gap-2 self-start rounded-[10px] bg-gradient-to-r from-beam-blue to-beam-violet px-4 py-2.5 text-[13.5px] font-medium text-white hover:brightness-110 shadow-lg shadow-beam-violet/20"
        >
          <Sparkles size={15} /> Run a prediction
        </Link>
      </div>

      {loading && kpis.length === 0 ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="animate-spin text-beam-violet" size={32} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
            <Card>
              <CardHeader
                title="Student performance trends"
                subtitle="Actual vs. predicted vs. class average (Firestore)"
                action={
                  <div className="flex rounded-[10px] border border-white/10 bg-white/[0.02] p-1">
                    {RANGES.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setRange(r.id)}
                        className={`rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                          range === r.id ? 'bg-white/[0.08] text-ink-100' : 'text-ink-500 hover:text-ink-300'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                }
              />
              <div className="h-[300px] px-3 pb-4 pt-6">
                <ResponsiveContainer>
                  <AreaChart data={trendData} margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b6ff5" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#3b6ff5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} width={34} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12.5, color: '#8891a8' }} />
                    <Area type="monotone" dataKey="average" name="Class average" stroke="#8891a8" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
                    <Area type="monotone" dataKey="predicted" name="Predicted" stroke="#8f5cf6" strokeWidth={2} fill="none" />
                    <Area type="monotone" dataKey="actual" name="Actual" stroke="#3b6ff5" strokeWidth={2.5} fill="url(#actualFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="flex flex-col">
              <CardHeader title="Students requiring attention" subtitle={`${atRiskList.length} flagged in Firestore`} />
              <div className="flex-1 space-y-1 px-3 pb-3 pt-3">
                {atRiskList.length === 0 ? (
                  <p className="p-4 text-center text-[13px] text-ink-400">No at-risk students flagged.</p>
                ) : (
                  atRiskList.slice(0, 5).map((s) => (
                    <Link
                      key={s.id}
                      to={`/app/students/${s.id}`}
                      className="flex items-center justify-between rounded-[10px] px-2.5 py-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-medium text-ink-300">
                          {s.name ? s.name.split(' ').map((n) => n[0]).join('') : 'ST'}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-ink-100">{s.name}</p>
                          <p className="text-[11.5px] text-ink-500">{s.department}, predicted {s.predictedScore}%</p>
                        </div>
                      </div>
                      <RiskBadge level={s.riskLevel} />
                    </Link>
                  ))
                )}
              </div>
              <Link
                to="/app/at-risk"
                className="flex items-center justify-center gap-1.5 border-t border-white/[0.06] py-3 text-[13px] font-medium text-beam-cyan hover:bg-white/[0.02]"
              >
                View all at-risk students <ArrowUpRight size={14} />
              </Link>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
