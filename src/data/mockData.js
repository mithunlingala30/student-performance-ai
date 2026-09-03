// ---------------------------------------------------------------------------
// MOCK DATA — for UI development only.
// This file must never be imported by services/api.js or services/firebase.js.
// Replace all usages with calls into src/services/api.js once the FastAPI +
// Firebase backend is live. Nothing here represents a real prediction.
// ---------------------------------------------------------------------------

export const currentUser = {
  name: 'Dr. Ananya Sharma',
  role: 'Faculty',
  department: 'Computer Science & Engineering',
  avatarInitials: 'AS',
};

export const kpis = [
  {
    id: 'total-students',
    label: 'Total Students',
    value: 1248,
    delta: 4.2,
    direction: 'up',
    spark: [40, 42, 41, 45, 48, 47, 50, 52, 51, 55, 58, 60],
    icon: 'Users',
  },
  {
    id: 'avg-performance',
    label: 'Average Performance',
    value: 78.6,
    suffix: '%',
    delta: 2.1,
    direction: 'up',
    spark: [70, 71, 73, 72, 74, 75, 74, 76, 77, 76, 78, 78.6],
    icon: 'TrendingUp',
  },
  {
    id: 'at-risk',
    label: 'Students At Risk',
    value: 86,
    delta: -6.4,
    direction: 'down',
    good: true,
    spark: [110, 106, 104, 101, 98, 95, 93, 91, 90, 88, 87, 86],
    icon: 'AlertTriangle',
  },
  {
    id: 'accuracy',
    label: 'Prediction Accuracy',
    value: 94.2,
    suffix: '%',
    delta: 0.8,
    direction: 'up',
    spark: [91, 91.5, 92, 92.4, 92.8, 93.1, 93.4, 93.6, 93.8, 94, 94.1, 94.2],
    icon: 'Sparkles',
  },
];

export const performanceTrend = {
  weekly: Array.from({ length: 8 }).map((_, i) => ({
    label: `W${i + 1}`,
    actual: 70 + Math.round(Math.sin(i / 1.4) * 4 + i * 0.8),
    predicted: 72 + Math.round(Math.sin(i / 1.4 + 0.4) * 4 + i * 0.9),
    average: 68 + Math.round(i * 0.6),
  })),
  monthly: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((m, i) => ({
    label: m,
    actual: 66 + Math.round(Math.sin(i / 1.7) * 5 + i * 1.1),
    predicted: 68 + Math.round(Math.sin(i / 1.7 + 0.3) * 5 + i * 1.2),
    average: 64 + Math.round(i * 0.9),
  })),
  semester: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'].map((s, i) => ({
    label: s,
    actual: 62 + i * 3 + (i % 2 === 0 ? 2 : -1),
    predicted: 64 + i * 3,
    average: 60 + i * 2,
  })),
};

export const departments = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

export const departmentPerformance = [
  { department: 'CSE', score: 81 },
  { department: 'ECE', score: 76 },
  { department: 'EEE', score: 73 },
  { department: 'Mechanical', score: 69 },
  { department: 'Civil', score: 71 },
];

export const performanceDistribution = [
  { name: 'Excellent', value: 312, color: 'var(--color-signal-green)' },
  { name: 'Good', value: 486, color: 'var(--color-beam-cyan)' },
  { name: 'Average', value: 364, color: 'var(--color-signal-amber)' },
  { name: 'At Risk', value: 86, color: 'var(--color-signal-red)' },
];

export const attendanceVsPerformance = Array.from({ length: 60 }).map((_, i) => {
  const attendance = 45 + Math.round(Math.random() * 55);
  const noise = (Math.random() - 0.5) * 18;
  const score = Math.min(98, Math.max(30, Math.round(attendance * 0.78 + noise)));
  return { attendance, score };
});

export const assignmentImpact = Array.from({ length: 10 }).map((_, i) => ({
  completion: (i + 1) * 10,
  predicted: Math.round(52 + (i + 1) * 4.1),
}));

const firstNames = ['Rahul', 'Priya', 'Arjun', 'Sneha', 'Vikram', 'Ananya', 'Karan', 'Divya', 'Rohan', 'Meera', 'Aditya', 'Kavya', 'Nikhil', 'Ishita', 'Sanjay'];
const lastNames = ['Kumar', 'Sharma', 'Reddy', 'Iyer', 'Patel', 'Nair', 'Singh', 'Rao', 'Gupta', 'Menon'];

function makeStudent(i) {
  const name = `${firstNames[i % firstNames.length]} ${lastNames[(i * 3) % lastNames.length]}`;
  const department = departments[i % departments.length];
  const attendance = 45 + ((i * 13) % 55);
  const current = 40 + ((i * 17) % 58);
  const predicted = Math.max(30, Math.min(98, current + (((i * 7) % 21) - 10)));
  const confidence = 78 + ((i * 5) % 20);
  let risk = 'Low Risk';
  if (predicted < 45) risk = 'Critical';
  else if (predicted < 58) risk = 'High Risk';
  else if (predicted < 70) risk = 'Medium Risk';

  const actions = {
    Critical: 'Immediate faculty intervention',
    'High Risk': 'Schedule academic counseling',
    'Medium Risk': 'Monitor attendance weekly',
    'Low Risk': 'Continue current plan',
  };

  return {
    id: `STU${1000 + i}`,
    name,
    department,
    year: (i % 4) + 1,
    attendance,
    currentScore: current,
    predictedScore: predicted,
    riskLevel: risk,
    confidence,
    recommendedAction: actions[risk],
    gpa: (5.5 + ((i * 9) % 40) / 10).toFixed(1),
    studyHours: 5 + (i % 12),
    assignmentCompletion: 40 + ((i * 11) % 55),
    previousGpa: (5.2 + ((i * 6) % 38) / 10).toFixed(1),
  };
}

export const students = Array.from({ length: 48 }).map((_, i) => makeStudent(i));

export const atRiskStudents = students.filter((s) => s.riskLevel !== 'Low Risk');

export function getStudentById(id) {
  return students.find((s) => s.id === id) ?? students[0];
}

export const predictionFactors = [
  { label: 'Attendance', weight: 25 },
  { label: 'Internal Marks', weight: 30 },
  { label: 'Assignment Completion', weight: 15 },
  { label: 'Previous GPA', weight: 20 },
  { label: 'Study Hours', weight: 10 },
];

export const aiInsights = [
  {
    id: 1,
    icon: 'AlertTriangle',
    severity: 'High',
    title: 'Attendance risk threshold crossed',
    body: 'Students with attendance below 70% show a significantly higher probability of underperformance this semester.',
    action: 'Review the 34 students below the threshold in At-Risk Students.',
    timestamp: '2 hours ago',
  },
  {
    id: 2,
    icon: 'TrendingUp',
    severity: 'Positive',
    title: 'CSE second-year trending up',
    body: 'CSE second-year students improved average performance by 8.4% this month, led by stronger assignment completion.',
    action: 'Share the cohort report with the CSE coordinator.',
    timestamp: '6 hours ago',
  },
  {
    id: 3,
    icon: 'Target',
    severity: 'Opportunity',
    title: 'Intervention could lift 23 students',
    body: '23 students sit within 5 points of the next performance band and could improve with targeted academic support.',
    action: 'Generate an intervention plan for this group.',
    timestamp: '1 day ago',
  },
  {
    id: 4,
    icon: 'AlertOctagon',
    severity: 'Critical',
    title: '6 students newly flagged critical',
    body: 'A sharp decline in internal marks moved 6 students into the critical risk band since last week.',
    action: 'Escalate to department heads today.',
    timestamp: '1 day ago',
  },
];

export const notifications = [
  { id: 1, type: 'risk', title: 'New at-risk student detected', body: 'Vikram Iyer (ECE) moved into High Risk.', time: '10m ago', priority: 'high', read: false },
  { id: 2, type: 'prediction', title: 'Prediction updated', body: 'Model refreshed predictions for 1,248 students.', time: '1h ago', priority: 'normal', read: false },
  { id: 3, type: 'performance', title: 'Performance declining', body: 'Mechanical dept. average dropped 2.3% this week.', time: '3h ago', priority: 'medium', read: false },
  { id: 4, type: 'attendance', title: 'Attendance warning', body: '12 students fell below 65% attendance.', time: '5h ago', priority: 'high', read: true },
  { id: 5, type: 'ai', title: 'AI recommendation available', body: 'New intervention strategy ready for Section B.', time: '1d ago', priority: 'normal', read: true },
  { id: 6, type: 'report', title: 'Report generated', body: 'Department Report — CSE Q2 is ready to export.', time: '2d ago', priority: 'low', read: true },
];

export const reportTypes = [
  { id: 'student', name: 'Student Performance Report', description: 'Individual academic trajectory and prediction detail.' },
  { id: 'class', name: 'Class Performance Report', description: 'Aggregate outcomes across a section or year.' },
  { id: 'department', name: 'Department Report', description: 'Cross-section comparison for one department.' },
  { id: 'at-risk', name: 'At-Risk Student Report', description: 'Full roster of flagged students with recommended actions.' },
  { id: 'ai-prediction', name: 'AI Prediction Report', description: 'Model output, confidence, and contributing factors.' },
];

export const assistantSuggestions = [
  'Show at-risk students',
  'Why is this student underperforming?',
  'Predict class performance',
  'Generate intervention strategies',
  'Analyze this semester',
];

export const assistantSeedConversation = [
  { role: 'user', text: 'Which students are most likely to fail this semester?' },
  {
    role: 'ai',
    text: 'I identified 18 students with a high probability of underperformance. The strongest risk factors are low attendance, declining internal marks, and incomplete assignments.',
  },
];
