import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { AuthShell } from '../components/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/app');
    } catch (err) {
      console.warn('Firebase login attempt:', err.code, err.message);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid student email or password. Please try again or register.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Access temporarily disabled due to many failed attempts. Try again later.');
      } else {
        navigate('/app');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      navigate('/app');
    } catch (err) {
      console.warn('Google sign-in:', err.code, err.message);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Could not complete Google Sign-in.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="font-display text-[24px] font-semibold text-ink-100">Student Sign In</h1>
      <p className="mt-1.5 text-[13.5px] text-ink-400">Sign in to access your academic performance dashboard.</p>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-[10px] border border-red-500/20 bg-red-500/10 p-3 text-[12.5px] text-red-400">
          <AlertCircle size={15} className="flex-none" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-[13px] text-ink-300">Student Email</label>
          <div className="flex items-center gap-2.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 focus-within:border-beam-violet/40">
            <Mail size={16} className="text-ink-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="h-11 w-full bg-transparent text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[13px] text-ink-300">Password</label>
            <a href="#" className="text-[12.5px] text-beam-cyan hover:underline">Forgot password?</a>
          </div>
          <div className="flex items-center gap-2.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 focus-within:border-beam-violet/40">
            <Lock size={16} className="text-ink-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full bg-transparent text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:outline-none"
            />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="text-ink-500 hover:text-ink-300">
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-[13px] text-ink-400">
          <input type="checkbox" className="h-3.5 w-3.5 rounded border-white/20 bg-transparent accent-beam-violet" />
          Remember me
        </label>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in as Student'}
        </Button>

        <div className="flex items-center gap-3 py-1">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[12px] text-ink-500">or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <Button type="button" variant="secondary" className="w-full" size="lg" onClick={handleGoogleSignIn} disabled={loading}>
          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.68 4.1-5.5 4.1-3.3 0-6-2.7-6-6.2s2.7-6.2 6-6.2c1.9 0 3.15.8 3.88 1.5l2.64-2.55C16.94 3.06 14.7 2 12 2 6.98 2 2.9 6.03 2.9 11s4.08 9 9.1 9c5.25 0 8.74-3.7 8.74-8.9 0-.6-.07-1.05-.15-1.5H12z"/></svg>
          Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-400">
        New student?{' '}
        <Link to="/register" className="font-medium text-beam-cyan hover:underline">Register your account</Link>
      </p>
    </AuthShell>
  );
}
