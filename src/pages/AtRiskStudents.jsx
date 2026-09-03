import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpRight, Loader2, Database } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { fetchAtRiskStudents } from '../services/api';

const RISK_LEVELS = ['All', 'Critical', 'High Risk', 'Medium Risk', 'Low Risk'];
const DEPARTMENTS = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

export function AtRiskStudents() {
  const [atRiskList, setAtRiskList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [risk, setRisk] = useState('All');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetchAtRiskStudents();
        setAtRiskList(res.data || []);
      } catch (err) {
        console.error('Error fetching at-risk students from Firestore:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return atRiskList.filter((s) => {
      if (search && !s.name?.toLowerCase().includes(search.toLowerCase()) && !s.id?.toLowerCase().includes(search.toLowerCase())) return false;
      if (department !== 'All' && s.department !== department) return false;
      if (risk !== 'All' && s.riskLevel !== risk) return false;
      return true;
    });
  }, [atRiskList, search, department, risk]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-[24px] font-semibold text-ink-100">Student Risk Assessment</h1>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
            <Database size={11} /> Cloud Firestore
          </span>
        </div>
        <p className="mt-1 text-[13.5px] text-ink-400">{atRiskList.length} students evaluated with real-time risk indicators from Firestore.</p>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name or ID…"
              className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] pl-9 pr-3 text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:border-beam-violet/40 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={14} className="text-ink-500" />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d} className="bg-navy-900">{d}</option>
              ))}
            </select>
            <select
              value={risk}
              onChange={(e) => setRisk(e.target.value)}
              className="h-10 rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
            >
              {RISK_LEVELS.map((r) => (
                <option key={r} value={r} className="bg-navy-900">{r}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="animate-spin text-beam-violet" size={30} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Search}
              title="No at-risk students match these filters"
              body="Try clearing a filter or searching a different name."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[12px] text-ink-500">
                  {['Student', 'Department', 'Attendance', 'Current score', 'Predicted score', 'Risk level', 'Confidence', 'Recommended action'].map((h) => (
                    <th key={h} className="px-5 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-white/[0.04] text-[13.5px] transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <Link to={`/app/students/${s.id}`} className="flex items-center gap-2.5 font-medium text-ink-100 hover:text-beam-cyan">
                        {s.name}
                        <ArrowUpRight size={12} className="text-ink-500" />
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink-400">{s.department}</td>
                    <td className="px-5 py-3.5 font-mono text-ink-300">{s.attendance}%</td>
                    <td className="px-5 py-3.5 font-mono text-ink-300">{s.currentScore}%</td>
                    <td className="px-5 py-3.5 font-mono text-ink-100">{s.predictedScore}%</td>
                    <td className="px-5 py-3.5"><RiskBadge level={s.riskLevel} /></td>
                    <td className="px-5 py-3.5 font-mono text-ink-400">{s.confidence}%</td>
                    <td className="px-5 py-3.5 text-ink-400">{s.recommendedAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
