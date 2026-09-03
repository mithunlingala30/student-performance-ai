import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, GraduationCap, Bell, ShieldCheck, Check, Database, Loader2, LogOut } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'academic', label: 'Academic', icon: GraduationCap },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

function Toggle({ label, description, defaultChecked = true }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-[13.5px] font-medium text-ink-100">{label}</p>
        {description && <p className="mt-0.5 text-[12px] text-ink-500">{description}</p>}
      </div>
      <button
        onClick={() => setOn((o) => !o)}
        className={`relative h-6 w-11 flex-none rounded-full transition-colors ${on ? 'bg-beam-violet' : 'bg-white/10'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${on ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
        />
      </button>
    </div>
  );
}

export function Settings() {
  const { userProfile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('account');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(userProfile?.name || 'Dr. Ananya Sharma');
  const [email, setEmail] = useState(userProfile?.email || 'ananya.sharma@university.edu');
  const [department, setDepartment] = useState(userProfile?.department || 'CSE');
  const [course, setCourse] = useState('B.Tech Computer Science');
  const [semester, setSemester] = useState('Semester 5');

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      navigate('/login');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        name,
        email,
        department,
        course,
        semester,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error('Error saving settings to Firestore:', e);
    } finally {
      setSaving(false);
    }
  };

  const initials = name
    ? name
        .replace('Dr. ', '')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AS';

  return (
    <div className="mx-auto max-w-[900px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">Settings</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore Profile
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">Manage your profile, academic department, and synced preferences.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-none items-center gap-1.5 rounded-[10px] border px-3.5 py-2 text-[13px] font-medium transition-colors ${
              tab === id ? 'border-beam-violet/40 bg-beam-violet/10 text-ink-100' : 'border-white/10 text-ink-400'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <Card>
        {tab === 'account' && (
          <>
            <CardHeader title="Account" subtitle="Your personal details in Firestore" />
            <div className="space-y-4 p-5 pt-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-beam-blue to-beam-violet text-[18px] font-semibold text-white">
                  {initials}
                </div>
                <div>
                  <p className="text-[14px] font-medium text-ink-100">{name}</p>
                  <p className="text-[12px] text-ink-400">{email}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-ink-400">Full name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] text-ink-400">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'academic' && (
          <>
            <CardHeader title="Academic" subtitle="Department, course, and semester" />
            <div className="grid gap-4 p-5 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-400">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3 text-[13.5px] text-ink-100 focus:outline-none"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d} className="bg-navy-900">{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-400">Course</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] text-ink-400">Current semester</label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="h-10 w-full rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-[13.5px] text-ink-100 focus:border-beam-violet/40 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {tab === 'notifications' && (
          <>
            <CardHeader title="Notifications" subtitle="Choose what you're alerted about" />
            <div className="divide-y divide-white/[0.06] px-5">
              <Toggle label="Email notifications" description="Weekly digest of key cohort metrics" />
              <Toggle label="Risk alerts" description="Immediate alert when a student is newly flagged in Firestore" />
              <Toggle label="Performance alerts" description="Notify on significant score movement" defaultChecked={false} />
            </div>
          </>
        )}

        {tab === 'security' && (
          <>
            <CardHeader title="Security" subtitle="Keep your Firebase account protected" />
            <div className="space-y-1 p-5 pt-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13.5px] font-medium text-ink-100">Password</p>
                  <p className="mt-0.5 text-[12px] text-ink-500">Managed via Firebase Authentication</p>
                </div>
                <Button variant="secondary" size="sm">Reset</Button>
              </div>
              <div className="border-t border-white/[0.06] py-3 flex items-center justify-between">
                <div>
                  <p className="text-[13.5px] font-medium text-ink-100">Session management</p>
                  <p className="mt-0.5 text-[12px] text-ink-500">Sign out of your active session on this device</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-[10px] border border-red-500/20 bg-red-500/10 px-3 py-2 text-[12.5px] font-medium text-red-400 transition-colors hover:bg-red-500/20"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            </div>
          </>
        )}

        <div className="flex items-center gap-3 border-t border-white/[0.06] p-4">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 size={15} className="animate-spin" /> : null}
            {saving ? 'Saving to Firestore…' : 'Save changes'}
          </Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-[12.5px] text-signal-green">
              <Check size={14} /> Saved to Firestore
            </span>
          )}
        </div>
      </Card>
    </div>
  );
}
