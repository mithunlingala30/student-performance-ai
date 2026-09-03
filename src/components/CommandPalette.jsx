import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight } from 'lucide-react';
import { fetchStudents } from '../services/api';

const SHORTCUTS = [
  { label: 'Go to Dashboard', to: '/app' },
  { label: 'Run AI Prediction', to: '/app/prediction' },
  { label: 'View At-Risk Students', to: '/app/at-risk' },
  { label: 'Open Analytics', to: '/app/analytics' },
  { label: 'Notifications', to: '/app/notifications' },
  { label: 'Settings', to: '/app/settings' },
];

export function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [students, setStudents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      fetchStudents().then((res) => setStudents(res.data || [])).catch(() => {});
    }
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) return { shortcuts: SHORTCUTS, matches: [] };
    const q = query.toLowerCase();
    return {
      shortcuts: SHORTCUTS.filter((s) => s.label.toLowerCase().includes(q)),
      matches: students.filter((s) => s.name?.toLowerCase().includes(q) || s.id?.toLowerCase().includes(q)).slice(0, 6),
    };
  }, [query, students]);

  if (!open) return null;

  const go = (to) => {
    navigate(to);
    setQuery('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24" onClick={onClose}>
      <div
        className="w-full max-w-lg overflow-hidden rounded-[14px] border border-white/10 bg-navy-900 shadow-2xl animate-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3.5">
          <Search size={17} className="text-ink-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Firestore students, or jump to a page..."
            className="w-full bg-transparent text-[14px] text-ink-100 placeholder:text-ink-500 focus:outline-none"
          />
          <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 text-[11px] text-ink-500">Esc</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.matches.length > 0 && (
            <div className="mb-2">
              <p className="px-2.5 py-1.5 text-[11px] text-ink-500">Firestore Students</p>
              {results.matches.map((s) => (
                <button
                  key={s.id}
                  onClick={() => go(`/app/students/${s.id}`)}
                  className="flex w-full items-center justify-between rounded-[10px] px-2.5 py-2.5 text-left text-[13.5px] text-ink-200 hover:bg-white/[0.05]"
                >
                  <span>
                    {s.name} <span className="text-ink-500">— {s.department}</span>
                  </span>
                  <ArrowUpRight size={14} className="text-ink-500" />
                </button>
              ))}
            </div>
          )}

          <p className="px-2.5 py-1.5 text-[11px] text-ink-500">Navigation</p>
          {results.shortcuts.map((s) => (
            <button
              key={s.to}
              onClick={() => go(s.to)}
              className="flex w-full items-center justify-between rounded-[10px] px-2.5 py-2.5 text-left text-[13.5px] text-ink-200 hover:bg-white/[0.05]"
            >
              {s.label}
              <ArrowUpRight size={14} className="text-ink-500" />
            </button>
          ))}
          {results.shortcuts.length === 0 && results.matches.length === 0 && (
            <p className="px-2.5 py-6 text-center text-[13px] text-ink-500">No results for “{query}”.</p>
          )}
        </div>
      </div>
    </div>
  );
}
