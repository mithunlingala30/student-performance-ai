import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, IdCard, AlertCircle } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

function Field({ icon: Icon, ...props }) {
  return (
    <div className="flex items-center gap-2.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 focus-within:border-beam-violet/40">
      <Icon size={16} className="text-ink-500" />
      <input {...props} className="h-11 w-full bg-transparent text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:outline-none" />
    </div>
  );
}

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [year, setYear] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register({
        name,
        email,
        password,
        department,
        studentOrFacultyId: studentId || `STU${Date.now().toString().slice(-4)}`,
        year: Number(year),
      });
      navigate('/app');
    } catch (err) {
      console.warn('Firebase registration error:', err.code, err.message);
      if (err.code === 'auth/email-already-in-use') {
        setError('An account with this student email already exists. Try signing in.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError(err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="font-display text-[24px] font-semibold text-ink-100">Student Registration</h1>
      <p className="mt-1.5 text-[13.5px] text-ink-400">Register to monitor your grades, attendance, and AI predictions.</p>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-[10px] border border-red-500/20 bg-red-500/10 p-3 text-[12.5px] text-red-400">
          <AlertCircle size={15} className="flex-none" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
        <div>
          <label className="mb-1.5 block text-[12.5px] text-ink-300">Full Name</label>
          <Field
            icon={User}
            placeholder="e.g. Maya Sharma"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] text-ink-300">Student Email</label>
          <Field
            icon={Mail}
            type="email"
            placeholder="student@university.edu"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] text-ink-300">Student ID / Roll No</label>
          <Field
            icon={IdCard}
            placeholder="e.g. STU1042"
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="mb-1.5 block text-[12.5px] text-ink-300">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d} className="bg-navy-900">{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] text-ink-300">Academic Year</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-11 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
            >
              {[1, 2, 3, 4].map((y) => (
                <option key={y} value={y} className="bg-navy-900">Year {y}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[12.5px] text-ink-300">Password</label>
          <Field
            icon={Lock}
            type="password"
            placeholder="Password (min. 6 characters)"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Creating student profile in Firestore…' : 'Create Student Account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-400">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-beam-cyan hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
