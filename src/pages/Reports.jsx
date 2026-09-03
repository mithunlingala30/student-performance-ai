import { useState, useEffect, useMemo } from 'react';
import { FileText, Download, FileSpreadsheet, Loader2, CheckCircle2, Database } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { generateReport, fetchStudents } from '../services/api';

const REPORT_TYPES = [
  { id: 'student', name: 'Student Performance Report', description: 'Individual academic trajectory and prediction detail from Firestore.' },
  { id: 'class', name: 'Class Performance Report', description: 'Aggregate outcomes across a section or year.' },
  { id: 'department', name: 'Department Report', description: 'Cross-section comparison for one department.' },
  { id: 'at-risk', name: 'At-Risk Student Report', description: 'Full roster of flagged students with recommended actions.' },
  { id: 'ai-prediction', name: 'AI Prediction Report', description: 'Model output, confidence, and contributing factors.' },
];

const DEPARTMENTS = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

export function Reports() {
  const [selected, setSelected] = useState(REPORT_TYPES[0].id);
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('idle'); // idle | generating | ready
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchStudents().then((res) => setStudents(res.data || [])).catch(() => {});
  }, []);

  const activeReport = REPORT_TYPES.find((r) => r.id === selected) || REPORT_TYPES[0];

  const stats = useMemo(() => {
    const list = department === 'All' ? students : students.filter((s) => s.department === department);
    const count = list.length || 1;
    const avgScore = (list.reduce((acc, s) => acc + (Number(s.predictedScore) || 75), 0) / count).toFixed(1);
    const atRiskCount = list.filter((s) => s.riskLevel && s.riskLevel !== 'Low Risk').length;
    const accuracy = Math.round(list.reduce((acc, s) => acc + (Number(s.confidence) || 92), 0) / count);

    return { avgScore, atRiskCount, accuracy };
  }, [students, department]);

  const handleGenerate = async () => {
    setStatus('generating');
    await Promise.all([generateReport({ type: selected, filters: { department } }), new Promise((r) => setTimeout(r, 1200))]);
    setStatus('ready');
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">Reports</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Live Firestore Records
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">Generate a formatted report directly from live Firestore student records.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader title="Report type" subtitle="Choose what this report should cover" />
          <div className="space-y-2 p-4 pt-3">
            {REPORT_TYPES.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setSelected(r.id);
                  setStatus('idle');
                }}
                className={`flex w-full items-start gap-3 rounded-[10px] border p-3.5 text-left transition-colors ${
                  selected === r.id
                    ? 'border-beam-violet/40 bg-beam-violet/[0.06]'
                    : 'border-white/[0.06] hover:border-white/15'
                }`}
              >
                <FileText size={16} className={`mt-0.5 flex-none ${selected === r.id ? 'text-beam-violet' : 'text-ink-500'}`} />
                <div>
                  <p className="text-[13.5px] font-medium text-ink-100">{r.name}</p>
                  <p className="mt-0.5 text-[12px] text-ink-500">{r.description}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-white/[0.06] p-4">
            <label className="mb-1.5 block text-[12.5px] text-ink-400">Filter by department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d} className="bg-navy-900">{d}</option>
              ))}
            </select>
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader title="Preview" subtitle={activeReport.name} />
          <div className="flex-1 p-5">
            <div className="rounded-[12px] border border-white/[0.06] bg-white/[0.02] p-5">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <div>
                  <p className="font-display text-[15px] font-semibold text-ink-100">{activeReport.name}</p>
                  <p className="text-[12px] text-ink-500">
                    Department: {department} — Generated {new Date().toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-ink-400">Preview</span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-[10px] border border-white/[0.06] p-3">
                  <p className="text-[11px] text-ink-500">Avg. score</p>
                  <p className="mt-1 font-display text-[16px] font-semibold text-ink-100">{stats.avgScore}%</p>
                </div>
                <div className="rounded-[10px] border border-white/[0.06] p-3">
                  <p className="text-[11px] text-ink-500">At-risk count</p>
                  <p className="mt-1 font-display text-[16px] font-semibold text-ink-100">{stats.atRiskCount}</p>
                </div>
                <div className="rounded-[10px] border border-white/[0.06] p-3">
                  <p className="text-[11px] text-ink-500">Prediction accuracy</p>
                  <p className="mt-1 font-display text-[16px] font-semibold text-ink-100">{stats.accuracy}%</p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-2.5 w-full rounded-full bg-white/[0.05]">
                    <div className="h-full rounded-full bg-gradient-to-r from-beam-blue to-beam-violet" style={{ width: `${60 + i * 8}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-white/[0.06] p-4">
            <Button onClick={handleGenerate} disabled={status === 'generating'}>
              {status === 'generating' ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
              {status === 'generating' ? 'Generating from Firestore…' : 'Generate Report'}
            </Button>
            <Button variant="secondary" disabled={status !== 'ready'} icon={Download}>
              Export PDF
            </Button>
            <Button variant="secondary" disabled={status !== 'ready'} icon={FileSpreadsheet}>
              Export CSV
            </Button>
            {status === 'ready' && (
              <span className="ml-auto flex items-center gap-1.5 text-[12.5px] text-signal-green">
                <CheckCircle2 size={14} /> Report ready
              </span>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
