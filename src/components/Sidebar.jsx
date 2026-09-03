import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  BrainCircuit,
  ShieldAlert,
  BarChart3,
  Bell,
  Settings,
  Radar,
  X,
  LogOut,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/app/students', label: 'Students', icon: Users },
  { to: '/app/prediction', label: 'Performance Prediction', icon: BrainCircuit },
  { to: '/app/at-risk', label: 'At-Risk Students', icon: ShieldAlert },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} />}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-white/[0.06] bg-navy-900 transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-beam-blue to-beam-violet">
              <Radar size={16} className="text-white" />
            </div>
            <div>
              <p className="font-display text-[13.5px] font-semibold leading-none text-ink-100">Prognosis</p>
              <p className="mt-1 text-[11px] leading-none text-ink-500">Academic Intelligence</p>
            </div>
          </div>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-100 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto px-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-white/[0.06] text-ink-100'
                    : 'text-ink-400 hover:bg-white/[0.03] hover:text-ink-200'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} className={isActive ? 'text-beam-cyan' : 'text-ink-500 group-hover:text-ink-300'} />
                  <span>{label}</span>
                  {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-beam-cyan" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-2 pt-1 border-t border-white/[0.06]">
          <button
            onClick={() => {
              if (onClose) onClose();
              logout();
              navigate('/login');
            }}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-ink-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={17} className="text-ink-500 group-hover:text-red-400" />
            <span>Sign out</span>
          </button>
        </div>

        <div className="m-3 mt-0 rounded-[12px] border border-white/[0.06] bg-gradient-to-br from-beam-blue/10 to-beam-violet/10 p-4">
          <p className="text-[12.5px] font-medium text-ink-100">Model status</p>
          <p className="mt-1 text-[12px] text-ink-400">Cloud Firestore connected.</p>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-green opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal-green" />
            </span>
            <span className="text-[11px] text-ink-400">Online, 94.2% accuracy</span>
          </div>
        </div>
      </aside>
    </>
  );
}
