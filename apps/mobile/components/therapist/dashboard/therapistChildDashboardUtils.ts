import { KIDS_WORLDS } from '../../../lib/kids/worlds';
import type { ChartPoint } from '@logora/shared/analytics';

export type ChartPeriod = '7d' | '30d' | '90d' | 'all';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function getWorldByOrder(order: number) {
  return KIDS_WORLDS.find((w) => w.order === order) ?? KIDS_WORLDS[0];
}

export function filterChartByPeriod(data: ChartPoint[], period: ChartPeriod): ChartPoint[] {
  if (period === 'all' || data.length === 0) return data;
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const filtered = data.filter((d) => {
    if (!d.date) return true;
    return new Date(d.date).getTime() >= cutoff;
  });
  return filtered.length > 0 ? filtered : data.slice(-Math.min(days, data.length));
}

export const NOTE_TYPES = [
  { id: 'progress', label: 'İlerleme gözlemi' },
  { id: 'weekly_goal', label: 'Haftalık hedef' },
  { id: 'concern', label: 'Endişe' },
  { id: 'parent_instruction', label: 'Ebeveyn talimatı' },
] as const;

export const CHART_PERIODS: { id: ChartPeriod; label: string }[] = [
  { id: '7d', label: '7 gün' },
  { id: '30d', label: '30 gün' },
  { id: '90d', label: '90 gün' },
  { id: 'all', label: 'Tümü' },
];
