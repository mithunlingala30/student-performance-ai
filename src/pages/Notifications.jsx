import { useState, useEffect } from 'react';
import { AlertTriangle, Sparkles, TrendingDown, ShieldAlert, FileText, BellOff, Loader2, Database } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { fetchNotifications } from '../services/api';
import { markNotificationReadInFirestore, markAllNotificationsReadInFirestore } from '../services/firebase';

const TYPE_ICON = {
  risk: ShieldAlert,
  prediction: Sparkles,
  performance: TrendingDown,
  attendance: AlertTriangle,
  ai: Sparkles,
  report: FileText,
};

const PRIORITY_TONE = { high: 'red', medium: 'amber', normal: 'cyan', low: 'slate' };

export function Notifications() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetchNotifications();
        setItems(res.data || []);
      } catch (err) {
        console.error('Error fetching notifications from Firestore:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = filter === 'all' ? items : items.filter((n) => !n.read);

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsReadInFirestore();
  };

  const markItemRead = async (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await markNotificationReadInFirestore(id);
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">Notifications</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">Stay ahead of risk changes and model updates in Firestore.</p>
        </div>
        <button onClick={markAllRead} className="text-[13px] font-medium text-beam-cyan hover:underline">
          Mark all as read
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`rounded-[10px] border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
              filter === t.id ? 'border-beam-violet/40 bg-beam-violet/10 text-ink-100' : 'border-white/10 text-ink-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="animate-spin text-beam-violet" size={30} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={BellOff} title="You're all caught up" body="New alerts about risk, predictions, and reports will show up here." />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => {
            const Icon = TYPE_ICON[n.type] ?? Sparkles;
            return (
              <Card
                key={n.id}
                onClick={() => markItemRead(n.id)}
                className={`flex items-start gap-3.5 p-4 cursor-pointer transition-all hover:border-white/15 ${
                  !n.read ? 'border-beam-violet/30 bg-beam-violet/[0.02]' : ''
                }`}
              >
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-white/[0.05]">
                  <Icon size={16} className="text-beam-cyan" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13.5px] font-medium text-ink-100">{n.title}</p>
                    {!n.read && <span className="h-1.5 w-1.5 flex-none rounded-full bg-beam-cyan" />}
                  </div>
                  <p className="mt-0.5 text-[13px] text-ink-400">{n.body}</p>
                </div>
                <div className="flex flex-none flex-col items-end gap-1.5">
                  <Badge tone={PRIORITY_TONE[n.priority] || 'cyan'} dot={false}>{n.priority}</Badge>
                  <span className="text-[11.5px] text-ink-500">{n.time}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
