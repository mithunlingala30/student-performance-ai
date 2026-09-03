import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Sparkles, Menu, Sun, Moon, Command, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { fetchNotifications } from '../services/api';

export function Topbar({ onMenuClick, onSearchClick, onAssistantClick }) {
  const { theme, toggleTheme } = useTheme();
  const { userProfile, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadNotifs() {
      try {
        const res = await fetchNotifications();
        const unread = (res.data || []).filter((n) => !n.read).length;
        setUnreadCount(unread);
      } catch (e) {
        console.warn('Could not load notification count:', e);
      }
    }
    loadNotifs();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      navigate('/login');
    }
  };

  const initials = userProfile?.avatarInitials || (userProfile?.name ? userProfile.name.slice(0, 2).toUpperCase() : 'AS');

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/[0.06] bg-navy-950/80 px-4 backdrop-blur-xl lg:px-6">
      <button onClick={onMenuClick} className="text-ink-300 hover:text-ink-100 lg:hidden">
        <Menu size={20} />
      </button>

      <button
        onClick={onSearchClick}
        className="flex h-10 flex-1 max-w-md items-center gap-2.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-ink-500 transition-colors hover:border-white/20 hover:text-ink-300"
      >
        <Search size={16} />
        <span className="text-[13.5px]">Search Firestore students...</span>
        <span className="ml-auto hidden items-center gap-1 rounded-md border border-white/10 px-1.5 py-0.5 text-[11px] text-ink-500 sm:flex">
          <Command size={11} />K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-400 transition-colors hover:bg-white/[0.05] hover:text-ink-100"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          onClick={onAssistantClick}
          className="hidden h-9 items-center gap-1.5 rounded-[10px] border border-beam-violet/25 bg-beam-violet/10 px-3 text-[13px] font-medium text-beam-violet transition-colors hover:bg-beam-violet/15 sm:flex"
        >
          <Sparkles size={14} />
          Ask AI
        </button>

        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-[10px] text-ink-400 transition-colors hover:bg-white/[0.05] hover:text-ink-100"
          aria-label="Notifications"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-red px-1 font-mono text-[10px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 border-l border-white/[0.08] pl-2">
          <div
            title={userProfile?.name || 'User'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-beam-blue to-beam-violet text-[12px] font-semibold text-white shadow-sm"
          >
            {initials}
          </div>
          <button
            onClick={handleLogout}
            title="Sign out to Login page"
            className="flex h-9 items-center gap-1.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-2.5 text-[12.5px] font-medium text-ink-300 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
