'use client';

import { LucideIcon } from 'lucide-react';

export function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = 'bg-primary',
  trend,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  trend?: { value: string; positive?: boolean };
}) {
  return (
    <div className="card flex items-start gap-4 min-h-[108px]">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        {trend && (
          <p className={`text-xs font-medium mt-1 ${trend.positive ? 'text-emerald-600' : 'text-amber-600'}`}>
            {trend.value}
          </p>
        )}
      </div>
    </div>
  );
}

export function PhonemeHeatmapGrid({
  phonemes,
  title = 'Fonem Isı Haritası',
}: {
  phonemes: { phoneme: string; accuracy: number }[];
  title?: string;
}) {
  const cellColor = (acc: number) => {
    if (acc >= 85) return 'bg-emerald-500 text-white';
    if (acc >= 70) return 'bg-emerald-300 text-emerald-900';
    if (acc >= 55) return 'bg-amber-300 text-amber-900';
    if (acc >= 40) return 'bg-orange-400 text-white';
    return 'bg-red-500 text-white';
  };

  return (
    <div className="card">
      <h3 className="font-bold text-gray-900 mb-4">{title}</h3>
      {phonemes.length === 0 ? (
        <p className="text-sm text-gray-400 py-8 text-center">Henüz fonem verisi yok</p>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          {phonemes.map((p) => (
            <div
              key={p.phoneme}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center text-center ${cellColor(p.accuracy)}`}
              title={`${p.phoneme}: %${p.accuracy}`}
            >
              <span className="text-lg font-bold">{p.phoneme}</span>
              <span className="text-[10px] font-semibold opacity-90">%{p.accuracy}</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center gap-4 mt-4 text-xs text-gray-400">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500" /> Zayıf</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-300" /> Orta</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500" /> Güçlü</span>
      </div>
    </div>
  );
}

export function PatientTypeBadge({ type }: { type: 'child' | 'adult' }) {
  return (
    <span
      className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
        type === 'child' ? 'bg-sky-100 text-sky-700' : 'bg-violet-100 text-violet-700'
      }`}
    >
      {type === 'child' ? 'Çocuk' : 'Yetişkin'}
    </span>
  );
}

export function EngagementBadge({ status }: { status: 'active' | 'at_risk' | 'broken' }) {
  const map = {
    active: { label: 'Aktif', cls: 'bg-emerald-50 text-emerald-700' },
    at_risk: { label: 'Risk', cls: 'bg-amber-50 text-amber-700' },
    broken: { label: 'Pasif', cls: 'bg-gray-100 text-gray-500' },
  };
  const { label, cls } = map[status];
  return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cls}`}>{label}</span>;
}

export function SeverityBadge({ severity }: { severity: 'info' | 'warning' | 'critical' }) {
  const map = {
    info: 'bg-blue-50 text-blue-700',
    warning: 'bg-amber-50 text-amber-700',
    critical: 'bg-red-50 text-red-700',
  };
  return (
    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${map[severity]}`}>
      {severity === 'critical' ? 'Kritik' : severity === 'warning' ? 'Uyarı' : 'Bilgi'}
    </span>
  );
}

export function TimelineList({ events }: { events: Array<{ id: string; type: string; title: string; description: string; date: string; score?: number }> }) {
  const iconFor = (type: string) => {
    switch (type) {
      case 'assessment': return '📋';
      case 'milestone': return '🏆';
      case 'regression': return '📉';
      case 'improvement': return '📈';
      case 'plan_completed': return '✅';
      case 'note': return '📝';
      default: return '🎯';
    }
  };

  return (
    <div className="space-y-0">
      {events.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">Zaman çizelgesi boş</p>
      ) : (
        events.map((e, i) => (
          <div key={e.id} className="flex gap-4 pb-6 relative">
            {i < events.length - 1 && <div className="absolute left-[15px] top-8 bottom-0 w-px bg-gray-100" />}
            <div className="w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 text-sm">
              {iconFor(e.type)}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-gray-900 text-sm">{e.title}</p>
                <span className="text-xs text-gray-400 shrink-0">
                  {new Date(e.date).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{e.description}</p>
              {e.score != null && (
                <span className="inline-block mt-1 text-xs font-medium text-primary bg-primary-50 px-2 py-0.5 rounded-full">
                  Skor: %{e.score}
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
