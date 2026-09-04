import { useMemo, useState, useEffect } from 'react';
import { Search, Sparkles, CheckCircle2, AlertCircle, Loader2, Database, Sliders, User, RotateCcw } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { GaugeRing } from '../components/ui/GaugeRing';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { fetchStudents, runPrediction } from '../services/api';

const FACTOR_COLOR = ['#3b6ff5', '#8f5cf6', '#22d3ee', '#34d399', '#fbbf24'];
const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

export function Prediction() {
  const [studentsList, setStudentsList] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('idle'); // idle | analyzing | done
  const [result, setResult] = useState(null);

  // Editable Form State
  const [formData, setFormData] = useState({
    studentId: '',
    studentName: 'Custom Student',
    department: 'CSE',
    year: 2,
    attendance: 82,
    internalMarks: 74,
    assignmentCompletion: 80,
    previousGpa: 7.6,
    studyHours: 12,
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetchStudents();
        const list = res.data || [];
        setStudentsList(list);
        if (list.length > 0) {
          const first = list[0];
          setFormData({
            studentId: first.id || '',
            studentName: first.name || 'Student',
            department: first.department || 'CSE',
            year: Number(first.year) || 1,
            attendance: Number(first.attendance) || 80,
            internalMarks: Number(first.currentScore) || 75,
            assignmentCompletion: Number(first.assignmentCompletion) || 80,
            previousGpa: Number(first.gpa || first.cgpa || first.previousGpa) || 7.5,
            studyHours: Number(first.studyHours) || 10,
          });
        }
      } catch (err) {
        console.error('Error fetching students for prediction:', err);
      }
    }
    load();
  }, []);

  const matches = useMemo(
    () => (query ? studentsList.filter((s) => s.name?.toLowerCase().includes(query.toLowerCase()) || s.id?.toLowerCase().includes(query.toLowerCase())).slice(0, 6) : []),
    [query, studentsList]
  );

  const selectStudent = (s) => {
    setFormData({
      studentId: s.id || '',
      studentName: s.name || '',
      department: s.department || 'CSE',
      year: Number(s.year) || 1,
      attendance: Number(s.attendance) || 80,
      internalMarks: Number(s.currentScore) || 75,
      assignmentCompletion: Number(s.assignmentCompletion) || 80,
      previousGpa: Number(s.gpa || s.cgpa || s.previousGpa) || 7.5,
      studyHours: Number(s.studyHours) || 10,
    });
    setQuery('');
    setStatus('idle');
    setResult(null);
  };

  const handleResetDefaults = () => {
    setFormData({
      studentId: '',
      studentName: 'Custom Student',
      department: 'CSE',
      year: 2,
      attendance: 80,
      internalMarks: 75,
      assignmentCompletion: 80,
      previousGpa: 7.5,
      studyHours: 10,
    });
    setStatus('idle');
    setResult(null);
  };

  const handleRun = async (e) => {
    if (e) e.preventDefault();
    setStatus('analyzing');
    setResult(null);
    const payload = {
      studentId: formData.studentId,
      studentName: formData.studentName,
      department: formData.department,
      attendance: Number(formData.attendance),
      internalMarks: Number(formData.internalMarks),
      assignmentCompletion: Number(formData.assignmentCompletion),
      previousGpa: Number(formData.previousGpa),
      studyHours: Number(formData.studyHours),
    };
    const [res] = await Promise.all([runPrediction(payload), new Promise((r) => setTimeout(r, 1200))]);
    setResult(res.data);
    setStatus('done');
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">AI Performance Prediction</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">
            Enter or adjust academic parameters to test performance outcomes in real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 self-start rounded-[10px] border border-white/10 bg-white/[0.03] px-3 py-2 text-[12.5px] font-medium text-ink-300 hover:text-ink-100 hover:bg-white/[0.06]"
        >
          <RotateCcw size={14} /> Reset Values
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6">
        {/* Left Column: Data Input Form */}
        <Card className="p-5 sm:p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[13px] font-medium text-ink-200">Load Existing Student (Optional)</label>
              {formData.studentId && (
                <span className="text-[11.5px] font-mono text-beam-cyan">ID: {formData.studentId}</span>
              )}
            </div>
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search registered students by name or ID to auto-fill..."
                className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] pl-10 pr-3.5 text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:border-beam-violet/40 focus:outline-none"
              />
              {matches.length > 0 && (
                <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-[10px] border border-white/10 bg-navy-900 shadow-2xl">
                  {matches.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectStudent(s)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] text-ink-200 hover:bg-white/[0.06]"
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="text-ink-500 text-[12px]">{s.department}, Year {s.year} • Score: {s.currentScore}%</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleRun} className="space-y-5">
            {/* Student Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-300">Student Name</label>
                <div className="flex items-center gap-2 rounded-[10px] border border-white/10 bg-white/[0.03] px-3 focus-within:border-beam-violet/40">
                  <User size={14} className="text-ink-500" />
                  <input
                    type="text"
                    required
                    value={formData.studentName}
                    onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                    className="h-10 w-full bg-transparent text-[13.5px] text-ink-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-300">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d} className="bg-navy-900">{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-300">Academic Year</label>
                <select
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                >
                  {[1, 2, 3, 4].map((y) => (
                    <option key={y} value={y} className="bg-navy-900">Year {y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Parameter Sliders & Direct Inputs */}
            <div className="rounded-[12px] border border-white/[0.06] bg-white/[0.02] p-4 space-y-4">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-200">
                <Sliders size={15} className="text-beam-cyan" />
                <span>Adjust Academic Input Parameters</span>
              </div>

              {/* Attendance */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[12.5px] text-ink-300 font-medium">Attendance Rate</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.attendance}
                      onChange={(e) => setFormData({ ...formData, attendance: Math.min(100, Math.max(0, Number(e.target.value))) })}
                      className="h-7 w-16 rounded-[6px] border border-white/10 bg-navy-950 text-center font-mono text-[13px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                    />
                    <span className="text-[12px] text-ink-500">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.attendance}
                  onChange={(e) => setFormData({ ...formData, attendance: Number(e.target.value) })}
                  className="w-full accent-beam-blue cursor-pointer"
                />
              </div>

              {/* Internal Marks */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[12.5px] text-ink-300 font-medium">Internal Assessment Marks</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.internalMarks}
                      onChange={(e) => setFormData({ ...formData, internalMarks: Math.min(100, Math.max(0, Number(e.target.value))) })}
                      className="h-7 w-16 rounded-[6px] border border-white/10 bg-navy-950 text-center font-mono text-[13px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                    />
                    <span className="text-[12px] text-ink-500">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.internalMarks}
                  onChange={(e) => setFormData({ ...formData, internalMarks: Number(e.target.value) })}
                  className="w-full accent-beam-violet cursor-pointer"
                />
              </div>

              {/* Assignment Completion */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[12.5px] text-ink-300 font-medium">Assignment Completion</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.assignmentCompletion}
                      onChange={(e) => setFormData({ ...formData, assignmentCompletion: Math.min(100, Math.max(0, Number(e.target.value))) })}
                      className="h-7 w-16 rounded-[6px] border border-white/10 bg-navy-950 text-center font-mono text-[13px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                    />
                    <span className="text-[12px] text-ink-500">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.assignmentCompletion}
                  onChange={(e) => setFormData({ ...formData, assignmentCompletion: Number(e.target.value) })}
                  className="w-full accent-beam-cyan cursor-pointer"
                />
              </div>

              {/* Previous GPA */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[12.5px] text-ink-300 font-medium">Previous GPA (0.0 – 10.0)</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={formData.previousGpa}
                      onChange={(e) => setFormData({ ...formData, previousGpa: Math.min(10, Math.max(0, Number(e.target.value))) })}
                      className="h-7 w-16 rounded-[6px] border border-white/10 bg-navy-950 text-center font-mono text-[13px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                    />
                  </div>
                </div>
                <input
                  type="range"
                  step="0.1"
                  min="0"
                  max="10"
                  value={formData.previousGpa}
                  onChange={(e) => setFormData({ ...formData, previousGpa: Number(e.target.value) })}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Study Hours */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[12.5px] text-ink-300 font-medium">Weekly Study Hours</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={formData.studyHours}
                      onChange={(e) => setFormData({ ...formData, studyHours: Math.min(50, Math.max(0, Number(e.target.value))) })}
                      className="h-7 w-16 rounded-[6px] border border-white/10 bg-navy-950 text-center font-mono text-[13px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                    />
                    <span className="text-[12px] text-ink-500">hrs</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={formData.studyHours}
                  onChange={(e) => setFormData({ ...formData, studyHours: Number(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={status === 'analyzing'}>
              {status === 'analyzing' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {status === 'analyzing' ? 'Calculating AI Prediction & Saving…' : 'Run Prediction on Entered Data'}
            </Button>
          </form>
        </Card>

        {/* Right Column: Prediction Output */}
        <div className="space-y-6">
          {status === 'analyzing' && (
            <Card className="flex flex-col items-center justify-center gap-3 p-12 text-center">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute h-16 w-16 animate-pulse-ring rounded-full border-2 border-beam-violet/50" />
                <span className="absolute h-16 w-16 animate-pulse-ring rounded-full border-2 border-beam-blue/50 [animation-delay:0.6s]" />
                <Sparkles size={22} className="text-beam-violet" />
              </div>
              <p className="text-[15px] font-medium text-ink-100">Running AI Model…</p>
              <p className="text-[13px] text-ink-400 max-w-xs">
                Evaluating attendance ({formData.attendance}%), internal marks ({formData.internalMarks}%), and GPA ({formData.previousGpa}).
              </p>
            </Card>
          )}

          {status === 'idle' && (
            <Card className="flex flex-col items-center justify-center p-12 text-center text-ink-400 space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04]">
                <Sparkles size={22} className="text-beam-cyan" />
              </div>
              <h3 className="font-display text-[16px] font-semibold text-ink-100">Ready to Predict</h3>
              <p className="text-[13px] text-ink-400 max-w-sm">
                Enter or fine-tune any parameters on the left and click <strong>Run Prediction</strong> to generate an instant outcome and explainable factors.
              </p>
            </Card>
          )}

          {status === 'done' && result && (
            <div className="space-y-5 animate-rise">
              <Card className="flex flex-col items-center justify-center p-6 text-center">
                <GaugeRing value={result.predictedScore} category={result.category} />
                <div className="mt-4 grid grid-cols-2 gap-3 w-full text-center">
                  <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-2.5">
                    <p className="text-[11px] text-ink-500">Expected GPA</p>
                    <p className="font-display font-semibold text-[17px] text-ink-100">{result.predictedGpa}</p>
                  </div>
                  <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-2.5">
                    <p className="text-[11px] text-ink-500">Confidence</p>
                    <p className="font-display font-semibold text-[17px] text-beam-cyan">{result.confidence}%</p>
                  </div>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] text-emerald-400">
                  <CheckCircle2 size={13} /> Saved to Firestore predictions
                </span>
              </Card>

              <Card>
                <CardHeader title="Contributing Factors" subtitle="Explainable AI factor breakdown" />
                <div className="space-y-3.5 p-5 pt-3">
                  {result.factors?.map((f, i) => (
                    <ProgressBar key={f.label} label={f.label} value={f.weight} color={FACTOR_COLOR[i % FACTOR_COLOR.length]} />
                  ))}
                </div>

                <div className="border-t border-white/[0.06] p-4 bg-white/[0.01]">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-signal-amber">
                    <AlertCircle size={14} /> Recommended Action
                  </p>
                  <p className="text-[13px] text-ink-300 leading-relaxed">
                    {result.recommendedAction || 'Continue regular study habits and maintain consistent attendance.'}
                  </p>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
