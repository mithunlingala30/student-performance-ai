import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, X, Loader2, Database } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { RiskBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { fetchStudents } from '../services/api';
import { addStudentToFirestore } from '../services/firebase';

const DEPARTMENTS = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

export function Students() {
  const [studentsList, setStudentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    department: 'CSE',
    year: 1,
    attendance: 85,
    currentScore: 75,
    gpa: '',
    studyHours: 10,
    assignmentCompletion: 85,
    previousGpa: '',
  });
  const [saving, setSaving] = useState(false);


  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await fetchStudents();
      setStudentsList(res.data || []);
    } catch (err) {
      console.error('Error fetching students from Firestore:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filtered = useMemo(
    () =>
      studentsList.filter((s) => {
        if (search && !s.name?.toLowerCase().includes(search.toLowerCase()) && !s.id?.toLowerCase().includes(search.toLowerCase())) return false;
        if (department !== 'All' && s.department !== department) return false;
        return true;
      }),
    [studentsList, search, department]
  );

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name.trim()) return;
    setSaving(true);
    try {
      const gpaNum = newStudent.gpa !== '' ? Number(newStudent.gpa) : 7.5;
      const attendanceVal = Number(newStudent.attendance) || 80;
      const currentScoreVal = Number(newStudent.currentScore) || 75;
      const assignVal = Number(newStudent.assignmentCompletion) || 80;
      const studyHoursVal = Number(newStudent.studyHours) || 10;
      const prevGpaNum = newStudent.previousGpa !== '' ? Number(newStudent.previousGpa) : gpaNum;

      // Calculate dynamic predicted score based on entered academic inputs
      const baseScore = Math.round(
        attendanceVal * 0.25 +
        currentScoreVal * 0.3 +
        assignVal * 0.15 +
        gpaNum * 10 * 0.2 +
        studyHoursVal * 2 * 0.1
      );
      const predictedScore = Math.max(30, Math.min(98, baseScore));

      let riskLevel = 'Low Risk';
      let recommendedAction = 'Continue current plan';
      if (predictedScore >= 85) {
        riskLevel = 'Low Risk';
        recommendedAction = 'Eligible for honors and advanced research mentoring';
      } else if (predictedScore >= 70) {
        riskLevel = 'Low Risk';
        recommendedAction = 'Maintain current study consistency';
      } else if (predictedScore >= 58) {
        riskLevel = 'Medium Risk';
        recommendedAction = 'Monitor weekly attendance and assignment submissions';
      } else if (predictedScore >= 45) {
        riskLevel = 'High Risk';
        recommendedAction = 'Schedule 1-on-1 counseling and remedial classes';
      } else {
        riskLevel = 'Critical';
        recommendedAction = 'Immediate faculty intervention required';
      }

      const formattedGpa = gpaNum.toFixed(1);
      const studentPayload = {
        name: newStudent.name.trim(),
        department: newStudent.department,
        year: Number(newStudent.year) || 1,
        attendance: attendanceVal,
        currentScore: currentScoreVal,
        gpa: formattedGpa,
        cgpa: formattedGpa,
        previousGpa: prevGpaNum.toFixed(1),
        studyHours: studyHoursVal,
        assignmentCompletion: assignVal,
        predictedScore,
        riskLevel,
        confidence: Math.min(98, 88 + Math.round(predictedScore % 10)),
        recommendedAction,
      };

      const added = await addStudentToFirestore(studentPayload);
      setStudentsList((prev) => [added, ...prev]);
      setShowAddModal(false);
      setNewStudent({
        name: '',
        department: 'CSE',
        year: 1,
        attendance: 85,
        currentScore: 75,
        gpa: '',
        studyHours: 10,
        assignmentCompletion: 85,
        previousGpa: '',
      });
    } catch (err) {
      console.error('Error adding student to Firestore:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">Students</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">{studentsList.length} students stored in Firestore.</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} icon={UserPlus}>
          Add student
        </Button>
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
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="h-10 rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d} className="bg-navy-900">{d}</option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="animate-spin text-beam-violet" size={30} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <Link key={s.id} to={`/app/students/${s.id}`}>
              <Card className="p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-gradient-to-br from-beam-blue/30 to-beam-violet/30 text-[12px] font-semibold text-ink-100">
                    {s.name ? s.name.split(' ').map((n) => n[0]).join('') : 'ST'}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-ink-100">{s.name}</p>
                    <p className="text-[11.5px] text-ink-500">{s.department}, Year {s.year}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.04] pt-3">
                  <span className="font-mono text-[13px] text-ink-300">CGPA {s.cgpa || s.gpa || (s.predictedScore ? (Number(s.predictedScore) / 10).toFixed(1) : '7.0')}</span>
                  <RiskBadge level={s.riskLevel || 'Low Risk'} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <Card className="w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-display text-[18px] font-semibold text-ink-100">Add Student to Firestore</h2>
              <button onClick={() => setShowAddModal(false)} className="text-ink-400 hover:text-ink-100">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-[12.5px] text-ink-400">Full Name</label>
                <input
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  placeholder="e.g. Maya Iyer"
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Department</label>
                  <select
                    value={newStudent.department}
                    onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
                  >
                    {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                      <option key={d} value={d} className="bg-navy-900">{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Year</label>
                  <select
                    value={newStudent.year}
                    onChange={(e) => setNewStudent({ ...newStudent, year: Number(e.target.value) })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13px] text-ink-200 focus:outline-none"
                  >
                    {[1, 2, 3, 4].map((y) => (
                      <option key={y} value={y} className="bg-navy-900">Year {y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Current CGPA (0.0 – 10.0)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    placeholder="e.g. 8.4"
                    value={newStudent.gpa}
                    onChange={(e) => setNewStudent({ ...newStudent, gpa: e.target.value })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Current Score / Marks (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newStudent.currentScore}
                    onChange={(e) => setNewStudent({ ...newStudent, currentScore: Number(e.target.value) })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Attendance (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newStudent.attendance}
                    onChange={(e) => setNewStudent({ ...newStudent, attendance: Number(e.target.value) })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Assignment Completion (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newStudent.assignmentCompletion}
                    onChange={(e) => setNewStudent({ ...newStudent, assignmentCompletion: Number(e.target.value) })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Study Hours / Week</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={newStudent.studyHours}
                    onChange={(e) => setNewStudent({ ...newStudent, studyHours: Number(e.target.value) })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] text-ink-400">Previous CGPA (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder="e.g. 8.0"
                    value={newStudent.previousGpa}
                    onChange={(e) => setNewStudent({ ...newStudent, previousGpa: e.target.value })}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none focus:border-beam-violet/40"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2.5 pt-2">
                <Button variant="secondary" type="button" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving to Firestore…' : 'Save Student'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
