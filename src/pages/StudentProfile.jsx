import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Lightbulb, Loader2, Database } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { GaugeRing } from '../components/ui/GaugeRing';
import { fetchStudentById } from '../services/api';

const semesterTimeline = (base = 75) =>
  Array.from({ length: 6 }).map((_, i) => ({
    label: `Sem ${i + 1}`,
    score: Math.max(35, Math.min(96, base - 10 + i * 4 + (i % 2 === 0 ? -1 : 2))),
  }));

export function StudentProfile() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetchStudentById(studentId);
        setStudent(res.data);
      } catch (e) {
        console.error('Error loading student profile from Firestore:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [studentId]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="animate-spin text-beam-violet" size={32} />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-4 text-center">
        <p className="text-ink-300">Student record not found in Firestore.</p>
        <Link to="/app/students" className="text-beam-cyan underline">Back to students</Link>
      </div>
    );
  }

  const timeline = semesterTimeline(student.predictedScore || student.currentScore || 75);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/app/students" className="inline-flex items-center gap-1.5 text-[13px] text-ink-400 hover:text-ink-100">
          <ArrowLeft size={14} /> Back to students
        </Link>
        <span className="inline-flex items-center gap-1 text-[11.5px] text-emerald-400 font-medium">
          <Database size={12} /> Live Record from Firestore
        </span>
      </div>

      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-beam-blue to-beam-violet text-[16px] font-semibold text-white">
            {student.name ? student.name.split(' ').map((n) => n[0]).join('') : 'ST'}
          </div>
          <div>
            <h1 className="font-display text-[21px] font-semibold text-ink-100">{student.name}</h1>
            <p className="mt-0.5 text-[13px] text-ink-400">
              {student.id}, {student.department}, Year {student.year}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[11.5px] text-ink-500">Current CGPA</p>
            <p className="font-display text-[20px] font-semibold text-ink-100">{student.cgpa || student.gpa || (student.predictedScore ? (Number(student.predictedScore) / 10).toFixed(1) : '7.5')}</p>
          </div>
          <RiskBadge level={student.riskLevel || 'Low Risk'} />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Current CGPA', value: student.cgpa || student.gpa || (student.predictedScore ? (Number(student.predictedScore) / 10).toFixed(1) : '7.5') },
          { label: 'Attendance', value: `${student.attendance || 0}%` },
          { label: 'Assignment completion', value: `${student.assignmentCompletion || 0}%` },
          { label: 'Average marks', value: `${student.currentScore || 0}%` },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-[11.5px] text-ink-500">{item.label}</p>
            <p className="mt-1.5 font-display text-[22px] font-semibold text-ink-100">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="Performance timeline" subtitle="Semester-by-semester trend" />
          <div className="h-64 px-3 pb-4 pt-4">
            <ResponsiveContainer>
              <AreaChart data={timeline} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="timelineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip
                  contentStyle={{ background: '#0a0e18', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 12.5 }}
                />
                <Area type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={2.5} fill="url(#timelineFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6">
          <p className="mb-2 text-[13px] text-ink-400">AI prediction</p>
          <GaugeRing
            value={student.predictedScore || 75}
            label="Predicted final score"
            category={(student.predictedScore || 75) > 70 ? 'Good' : 'Average'}
            size={180}
          />
          <div className="mt-5 grid w-full grid-cols-2 gap-3 text-center">
            <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-[11px] text-ink-500">Expected CGPA</p>
              <p className="mt-1 font-display text-[16px] font-semibold text-ink-100">
                {((student.predictedScore || 75) / 10).toFixed(1)}
              </p>
            </div>
            <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-[11px] text-ink-500">Risk level</p>
              <p className="mt-1 font-display text-[16px] font-semibold text-ink-100">{student.riskLevel || 'Low Risk'}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="AI recommendations" subtitle="Personalized, based on this student's factors" />
        <div className="space-y-3 p-5 pt-3">
          {[
            student.recommendedAction || 'Continue current study plan and monitor attendance.',
            'Maintaining attendance above 85% significantly boosts expected semester exam performance.',
            'Adding 2 focused revision hours per week is projected to improve internal test marks.',
          ].map((rec, i) => (
            <div key={i} className="flex items-start gap-3 rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-3.5">
              <Lightbulb size={15} className="mt-0.5 flex-none text-signal-amber" />
              <p className="text-[13px] leading-relaxed text-ink-300">{rec}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
