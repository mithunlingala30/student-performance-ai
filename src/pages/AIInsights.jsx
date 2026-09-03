import { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, Target, AlertOctagon, ArrowRight, Loader2, Database } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { fetchAiInsights } from '../services/api';

const ICONS = { AlertTriangle, TrendingUp, Target, AlertOctagon };

const SEVERITY_TONE = {
  High: 'amber',
  Positive: 'green',
  Opportunity: 'cyan',
  Critical: 'critical',
};

const SEVERITY_ICON_COLOR = {
  High: 'text-signal-amber',
  Positive: 'text-signal-green',
  Opportunity: 'text-beam-cyan',
  Critical: 'text-signal-red',
};

export function AIInsights() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetchAiInsights();
        setInsights(res.data || []);
      } catch (err) {
        console.error('Error fetching insights from Firestore:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[24px] font-semibold text-ink-100">AI-generated academic insights</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
              <Database size={11} /> Cloud Firestore
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-ink-400">Automated pattern detection from your Firestore cohort activity.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-16">
          <Loader2 className="animate-spin text-beam-violet" size={30} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {insights.map((insight) => {
            const Icon = ICONS[insight.icon] || AlertTriangle;
            return (
              <Card key={insight.id} className="flex flex-col p-5 transition-all hover:border-white/15">
                <div className="flex items-start justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/[0.05]">
                    <Icon size={17} className={SEVERITY_ICON_COLOR[insight.severity] || 'text-beam-cyan'} />
                  </div>
                  <Badge tone={SEVERITY_TONE[insight.severity] || 'cyan'}>{insight.severity}</Badge>
                </div>

                <h3 className="mt-4 font-display text-[15.5px] font-semibold text-ink-100">{insight.title}</h3>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-400">{insight.body}</p>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                  <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-beam-cyan">
                    {insight.action} <ArrowRight size={13} />
                  </p>
                  <span className="text-[11.5px] text-ink-500">{insight.timestamp}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
