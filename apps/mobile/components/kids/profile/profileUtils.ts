import { LEVEL_XP_THRESHOLDS } from '@logora/shared/constants';
import { getWorld, STORY_WORLD_ORDER, type WorldId } from '../../../lib/kids/worlds';
import { BADGE_CATALOG } from '../../../lib/kids/rewards/badges';

export const FEATURED_BADGE_IDS = ['first-crystal', 'boss-winner', 'streak-7', 'chest-finder'] as const;

export const BADGE_DISPLAY_NAMES: Record<string, string> = {
  'first-crystal': 'İlk Kristal',
  'boss-winner': 'Boss Yenen',
  'streak-7': '7 Gün Serisi',
  'chest-finder': 'Kaşif',
};

export function computeXpProgress(level: number, xp: number) {
  const currentThreshold = LEVEL_XP_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = LEVEL_XP_THRESHOLDS[level] ?? LEVEL_XP_THRESHOLDS[LEVEL_XP_THRESHOLDS.length - 1];
  const progress =
    nextThreshold > currentThreshold ? (xp - currentThreshold) / (nextThreshold - currentThreshold) : 1;
  return {
    currentThreshold,
    nextThreshold,
    progress: Math.min(Math.max(progress, 0), 1),
  };
}

export type WorldTimelineStatus = 'completed' | 'in_progress' | 'locked';

export interface WorldTimelineItem {
  worldId: WorldId;
  title: string;
  titleEn: string;
  emoji: string;
  accentColor: string;
  status: WorldTimelineStatus;
  order: number;
}

export function buildWorldTimeline(completedWorlds: WorldId[], unlockedWorlds: WorldId[]): WorldTimelineItem[] {
  return STORY_WORLD_ORDER.map((worldId, index) => {
    const world = getWorld(worldId);
    let status: WorldTimelineStatus = 'locked';
    if (completedWorlds.includes(worldId)) status = 'completed';
    else if (unlockedWorlds.includes(worldId)) status = 'in_progress';

    return {
      worldId,
      title: world.title,
      titleEn: world.titleEn,
      emoji: world.emoji,
      accentColor: world.accentColor,
      status,
      order: index + 1,
    };
  });
}

export function getDisplayBadges(unlockedIds: string[]) {
  const featured = FEATURED_BADGE_IDS.map((id) => BADGE_CATALOG.find((b) => b.id === id)).filter(Boolean);
  const rest = BADGE_CATALOG.filter((b) => !FEATURED_BADGE_IDS.includes(b.id as (typeof FEATURED_BADGE_IDS)[number]));
  return [...featured, ...rest].map((badge) => ({
    ...badge!,
    name: BADGE_DISPLAY_NAMES[badge!.id] ?? badge!.name,
    unlocked: unlockedIds.includes(badge!.id),
  }));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (name.trim().charAt(0) || '?').toUpperCase();
}
