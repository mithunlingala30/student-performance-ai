import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { AssistantPanel } from '../components/AssistantPanel';
import { CommandPalette } from '../components/CommandPalette';

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen bg-navy-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[248px]">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          onSearchClick={() => setPaletteOpen(true)}
          onAssistantClick={() => setAssistantOpen(true)}
        />
        <main className="px-4 pb-24 pt-6 lg:px-6">
          <Outlet />
        </main>
      </div>

      <button
        onClick={() => setAssistantOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-beam-blue to-beam-violet text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition-transform hover:scale-105 active:scale-95 sm:hidden"
        aria-label="Open AI Assistant"
      >
        <Sparkles size={20} />
      </button>

      <AssistantPanel open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
