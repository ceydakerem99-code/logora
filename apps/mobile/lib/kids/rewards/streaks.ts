export interface StreakReward {
  days: number;
  coins: number;
  xp: number;
  badgeId?: string;
  accessoryId?: string;
  label: string;
}

export const STREAK_MILESTONES: StreakReward[] = [
  { days: 3, coins: 20, xp: 15, badgeId: 'streak-3', label: '3 gün serisi!' },
  { days: 7, coins: 50, xp: 35, badgeId: 'streak-7', label: '7 gün serisi!' },
  { days: 14, coins: 75, xp: 50, accessoryId: 'backpack', label: '2 haftalık seri!' },
  { days: 30, coins: 150, xp: 100, badgeId: 'streak-30', label: '30 gün serisi!' },
];

export function getStreakRewardForDay(streakDays: number): StreakReward | undefined {
  return STREAK_MILESTONES.find((m) => m.days === streakDays);
}

export function updateStreakStats(lastLoginDate: string | null, today: string): {
  currentStreak: number;
  longestStreak: number;
  isNewDay: boolean;
  streakBroken: boolean;
} {
  if (!lastLoginDate) {
    return { currentStreak: 1, longestStreak: 1, isNewDay: true, streakBroken: false };
  }

  if (lastLoginDate === today) {
    return { currentStreak: 0, longestStreak: 0, isNewDay: false, streakBroken: false };
  }

  const last = new Date(lastLoginDate);
  const now = new Date(today);
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return { currentStreak: 1, longestStreak: 0, isNewDay: true, streakBroken: false };
  }

  return { currentStreak: 1, longestStreak: 0, isNewDay: true, streakBroken: diffDays > 1 };
}

/** Compute streak from stored values after login */
export function computeNextStreak(current: number, longest: number, streakBroken: boolean, isNewDay: boolean): { current: number; longest: number } {
  if (!isNewDay) return { current, longest };
  const next = streakBroken ? 1 : current + 1;
  return { current: next, longest: Math.max(longest, next) };
}

export const WEEKLY_BONUS_COINS = 30;
export const MONTHLY_BONUS_COINS = 100;
