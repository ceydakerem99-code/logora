'use client';

import { LucideIcon } from 'lucide-react';

export function AdminMetricCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = 'bg-slate-800',
  trend,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  trend?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3 min-h-[96px] shadow-sm">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accent}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
        {trend && <p className="text-xs font-medium text-emerald-600 mt-0.5">{trend}</p>}
      </div>
    </div>
  );
}

export function StatusBadge({ status, map }: { status: string; map?: Record<string, { label: string; cls: string }> }) {
  const defaults: Record<string, { label: string; cls: string }> = {
    active: { label: 'Aktif', cls: 'bg-emerald-50 text-emerald-700' },
    suspended: { label: 'Askıda', cls: 'bg-amber-50 text-amber-700' },
    deleted: { label: 'Silindi', cls: 'bg-red-50 text-red-700' },
    pending: { label: 'Bekliyor', cls: 'bg-amber-50 text-amber-700' },
    approved: { label: 'Onaylı', cls: 'bg-emerald-50 text-emerald-700' },
    rejected: { label: 'Reddedildi', cls: 'bg-red-50 text-red-700' },
    healthy: { label: 'Sağlıklı', cls: 'bg-emerald-50 text-emerald-700' },
    degraded: { label: 'Düşük', cls: 'bg-amber-50 text-amber-700' },
    critical: { label: 'Kritik', cls: 'bg-red-50 text-red-700' },
  };
  const { label, cls } = (map ?? defaults)[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
}

export function AdminTable({
  columns,
  rows,
  onRowClick,
}: {
  columns: Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>;
  rows: Record<string, unknown>[];
  onRowClick?: (row: Record<string, unknown>) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            {columns.map((c) => (
              <th key={c.key} className="text-left py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="text-center py-12 text-slate-400">Kayıt yok</td></tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={i}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-slate-50 last:border-0 ${onRowClick ? 'hover:bg-slate-50 cursor-pointer' : ''}`}
              >
                {columns.map((c) => (
                  <td key={c.key} className="py-3 px-4 text-slate-700">
                    {c.render ? c.render(row) : String(row[c.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function FilterPills({ options, value, onChange }: {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-2 flex-wrap mb-4">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            value === o.value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
      </div>
      {action}
    </div>
  );
}
