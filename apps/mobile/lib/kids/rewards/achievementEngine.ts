import type { ChildRewardStats } from './types';
import { BADGE_CATALOG } from './badges';

export interface UnlockedBadge {
  badgeId: string;
  unlockedAt: string;
}

export function evaluateBadges(
  stats: ChildRewardStats,
  alreadyUnlocked: string[],
  context?: { gameId?: string; storyChapter?: number; worldsCompleted?: number },
): UnlockedBadge[] {
  const newly: UnlockedBadge[] = [];
  const now = new Date().toISOString();

  const statMap: Record<string, number> = {
    games_completed: stats.gamesCompleted,
    perfect_sessions: stats.perfectSessions,
    chests_found: stats.chestsFound,
    boss_wins: stats.bossWins,
    story_chapters: context?.storyChapter ?? stats.storyChapters,
    streak_days: stats.currentStreak,
    worlds_completed: context?.worldsCompleted ?? 0,
    daily_quests_completed: 0,
    game_completed: context?.gameId === 'story-keeper' ? 1 : 0,
    exercises_completed: stats.gamesCompleted,
    perfect_score: stats.perfectSessions >= 1 ? 1 : 0,
  };

  for (const badge of BADGE_CATALOG) {
    if (alreadyUnlocked.includes(badge.id)) continue;
    const value = statMap[badge.requirementType] ?? 0;
    if (value >= badge.requirementValue) {
      newly.push({ badgeId: badge.id, unlockedAt: now });
    }
  }

  return newly;
}

export function getEngagementRate(stats: ChildRewardStats): number {
  if (stats.gamesCompleted === 0) return 0;
  const consistency = Math.min(stats.currentStreak / 7, 1) * 40;
  const activity = Math.min(stats.gamesCompleted / 20, 1) * 40;
  const exploration = Math.min(stats.chestsFound / 5, 1) * 20;
  return Math.round(consistency + activity + exploration);
}
