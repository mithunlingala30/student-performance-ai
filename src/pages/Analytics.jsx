import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, Legend,
} from 'recharts';
import { Database, Loader2, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { fetchStudents } from '../services/api';

const tooltipStyle = {
  backgroundColor: '#0a0e18',
  borderColor: 'rgba(255,255,255,0.1)',
  borderRadius: 10,
  fontSize: 12.5,
  color: '#eef1f8',
};

function CustomScatterTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-[10px] border border-white/10 bg-navy-900 p-2.5 text-[12px] shadow-xl">
      <p className="font-semibold text-ink-100">{data.name}</p>
      <p className="text-ink-400">{data.department} • Year {data.year}</p>
      <div className="mt-1 space-y-0.5 font-mono text-[11.5px]">
        <p className="text-beam-cyan">Attendance: {data.attendance}%</p>
        <p className="text-beam-violet">Predicted Score: {data.predictedScore}%</p>
        <p className="text-ink-300">Current Score: {data.currentScore}%</p>
      </div>
    </div>
  );
}

export function Analytics() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const stuRes = await fetchStudents();
        setStudents(stuRes.data || []);
      } catch (err) {
        console.error('Error fetching analytics from Firestore:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // 1. Student-by-Student Comparison: Current vs. Predicted Score
  const studentPredictionsComparison = useMemo(() => {
    return students.map((s) => ({
      name: s.name || s.id,
      currentScore: Number(s.currentScore) || 0,
      predictedScore: Number(s.predictedScore) || Number(s.currentScore) || 0,
      attendance: Number(s.attendance) || 0,
      department: s.department || 'CSE',
      riskLevel: s.riskLevel || 'Low Risk',
      gpa: s.cgpa || s.gpa || (Number(s.predictedScore || 70) / 10).toFixed(1),
      confidence: Number(s.confidence) || 90,
    }));
  }, [students]);

  // 2. Department Predicted Performance
  const departmentPerformance = useMemo(() => {
    const depts = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];
    return depts
      .map((d) => {
        const match = students.filter((s) => s.department === d);
        const avg = match.length > 0
          ? Math.round(match.reduce((acc, s) => acc + (Number(s.predictedScore) || 70), 0) / match.length)
          : null;
        return { department: d, count: match.length, score: avg };
      })
      .filter((d) => d.count > 0);
  }, [students]);

  // 3. Risk / Performance Tier Distribution
  const performanceDistribution = useMemo(() => {
    let excellent = 0;
    let good = 0;
    let average = 0;
    let atRisk = 0;

    students.forEach((s) => {
      const score = Number(s.predictedScore) || Number(s.currentScore) || 70;
      if (score >= 85) excellent++;
      else if (score >= 70) good++;
      else if (score >= 55) average++;
      else atRisk++;
    });

    const total = students.length || 1;
    return [
      { name: `Excellent (>=85%) [${excellent}]`, value: excellent, color: '#34d399' },
      { name: `Good (70-84%) [${good}]`, value: good, color: '#22d3ee' },
      { name: `Average (55-69%) [${average}]`, value: average, color: '#fbbf24' },
      { name: `At Risk (<55%) [${atRisk}]`, value: atRisk, color: '#f8717a' },
    ].filter((item) => item.value > 0 || total === 0);
  }, [students]);

  // 4. Attendance vs Predicted Score Scatter (Every point is an actual Firestore student)
  const studentScatter = useMemo(() => {
    return students.map((s) => ({
      name: s.name,
      department: s.department,
      year: s.year,
      attendance: Number(s.attendance) || 70,
      currentScore: Number(s.currentScore) || 70,
      predictedScore: Number(s.predictedScore) || 70,
      assignmentCompletion: Number(s.assignmentCompletion) || 70,
    }));
  }, [students]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">AI Performance Analytics</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">
            Real-time cohort insights and predicted trajectories for {students.length} students in Firestore.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-16">
          <Loader2 className="animate-spin text-beam-violet" size={32} />
        </div>
      ) : (
        <>
          {/* Main Chart: Individual Student Predictions (Current vs Predicted) */}
          <Card>
            <CardHeader
              title="Student-by-Student AI Predictions"
              subtitle="Comparing internal marks against AI predicted semester scores"
            />
            <div className="h-80 px-3 pb-4 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentPredictionsComparison} margin={{ left: -10, right: 10, top: 10, bottom: 20 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#eef1f8', fontSize: 12.5 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} width={34} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Legend wrapperStyle={{ fontSize: 12.5, color: '#8891a8' }} />
                  <Bar dataKey="currentScore" name="Current Internal Score (%)" fill="#3b6ff5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="predictedScore" name="AI Predicted Score (%)" fill="#8f5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Grid of 2x2 Core Analytic Models */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Department Performance */}
            <Card>
              <CardHeader title="Department Predicted Averages" subtitle="Calculated from registered students in Firestore" />
              <div className="h-72 px-3 pb-4 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentPerformance} margin={{ left: -10, right: 10 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="department" tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#8891a8', fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="score" name="Avg Predicted Score (%)" radius={[6, 6, 0, 0]} fill="#22d3ee" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Performance Distribution */}
            <Card>
              <CardHeader title="Student Performance Distribution" subtitle="Cohort split across academic performance tiers" />
              <div className="flex h-72 items-center px-3 pb-4 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={performanceDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {performanceDistribution.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                      iconType="circle"
                      wrapperStyle={{ fontSize: 12, color: '#b9c1d6' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Attendance vs Predicted Score */}
            <Card>
              <CardHeader title="Attendance vs. Predicted Score" subtitle="Hover any point to inspect individual student details" />
              <div className="h-72 px-3 pb-4 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ left: -10, right: 10 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      type="number"
                      domain={[30, 100]}
                      dataKey="attendance"
                      name="Attendance"
                      unit="%"
                      tick={{ fill: '#8891a8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="number"
                      domain={[20, 100]}
                      dataKey="predictedScore"
                      name="Predicted Score"
                      unit="%"
                      tick={{ fill: '#8891a8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={30}
                    />
                    <Tooltip content={<CustomScatterTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter data={studentScatter} fill="#34d399" fillOpacity={0.8} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Assignment Completion vs Predicted Score */}
            <Card>
              <CardHeader title="Assignments vs. Predicted Score" subtitle="Mapping assignment submission rate against prediction" />
              <div className="h-72 px-3 pb-4 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ left: -10, right: 10 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      type="number"
                      domain={[30, 100]}
                      dataKey="assignmentCompletion"
                      name="Assignment Rate"
                      unit="%"
                      tick={{ fill: '#8891a8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="number"
                      domain={[20, 100]}
                      dataKey="predictedScore"
                      name="Predicted Score"
                      unit="%"
                      tick={{ fill: '#8891a8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={30}
                    />
                    <Tooltip content={<CustomScatterTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter data={studentScatter} fill="#fbbf24" fillOpacity={0.8} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Student Prediction Summary Table */}
          <Card className="overflow-hidden">
            <CardHeader
              title="Student Prediction Matrix"
              subtitle="Detailed breakdown for all students in your Firestore database"
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[12px] text-ink-500">
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Department</th>
                    <th className="px-5 py-3 font-medium">Attendance</th>
                    <th className="px-5 py-3 font-medium">Current Marks</th>
                    <th className="px-5 py-3 font-medium">Predicted Score</th>
                    <th className="px-5 py-3 font-medium">Expected GPA</th>
                    <th className="px-5 py-3 font-medium">Risk Status</th>
                    <th className="px-5 py-3 font-medium">AI Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-b border-white/[0.04] text-[13.5px] transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <Link to={`/app/students/${s.id}`} className="flex items-center gap-1.5 font-medium text-ink-100 hover:text-beam-cyan">
                          {s.name} <ArrowUpRight size={12} className="text-ink-500" />
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-ink-400">{s.department}, Year {s.year}</td>
                      <td className="px-5 py-3.5 font-mono text-ink-300">{s.attendance}%</td>
                      <td className="px-5 py-3.5 font-mono text-ink-300">{s.currentScore}%</td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-beam-violet">{s.predictedScore}%</td>
                      <td className="px-5 py-3.5 font-mono text-ink-200">{s.cgpa || s.gpa || (Number(s.predictedScore || 70) / 10).toFixed(1)}</td>
                      <td className="px-5 py-3.5"><RiskBadge level={s.riskLevel} /></td>
                      <td className="px-5 py-3.5 font-mono text-emerald-400">{s.confidence || 92}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
