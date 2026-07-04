import { getWorld, STORY_WORLD_ORDER, type WorldId } from '../../../lib/kids/worlds';
import type { TherapyReport } from '../../../lib/kids/therapy/types';

export function getCurrentWorld(unlockedWorlds: WorldId[], completedWorlds: WorldId[]) {
  const activeId =
    STORY_WORLD_ORDER.find((id) => unlockedWorlds.includes(id) && !completedWorlds.includes(id)) ??
    [...STORY_WORLD_ORDER].reverse().find((id) => completedWorlds.includes(id)) ??
    STORY_WORLD_ORDER[0];
  return getWorld(activeId);
}

export function countWeeklySessions(report: TherapyReport | null): number {
  if (!report) return 0;
  return report.weeklyScores.filter((s) => s > 0).length;
}

export const SCREEN_TIME_OPTIONS = [15, 30, 45, 60] as const;
export type DashboardScreenTime = (typeof SCREEN_TIME_OPTIONS)[number];

export function normalizeScreenTime(minutes: number): DashboardScreenTime {
  const match = SCREEN_TIME_OPTIONS.find((m) => m === minutes);
  return match ?? 30;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (name.trim().charAt(0) || 'P').toUpperCase();
}
