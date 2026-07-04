import type { AdvancementOutcome } from './types';

/** Clinical advancement thresholds */
export const ADVANCEMENT_THRESHOLDS = {
  repeat: 60,
  advance: 80,
} as const;

export function decideAdvancement(avgScore: number): AdvancementOutcome {
  if (avgScore < ADVANCEMENT_THRESHOLDS.repeat) return 'repeat';
  if (avgScore >= ADVANCEMENT_THRESHOLDS.advance) return 'advance';
  return 'continue_support';
}

export function getAdvancementLabel(outcome: AdvancementOutcome): string {
  switch (outcome) {
    case 'repeat':
      return 'Tekrar — destekle pekiştir';
    case 'continue_support':
      return 'Devam — destekle ilerle';
    case 'advance':
      return 'Harika — bir sonraki seviye!';
  }
}

export function computeNextLevel(
  currentLevel: number,
  outcome: AdvancementOutcome,
  maxLevel: number,
): number {
  switch (outcome) {
    case 'repeat':
      return Math.max(1, currentLevel);
    case 'continue_support':
      return Math.min(maxLevel, currentLevel + (Math.random() > 0.6 ? 1 : 0));
    case 'advance':
      return Math.min(maxLevel, currentLevel + 1);
  }
}

export function updateStreakCounters(
  consecutiveHigh: number,
  consecutiveLow: number,
  avgScore: number,
): { consecutiveHighScores: number; consecutiveLowScores: number } {
  if (avgScore >= ADVANCEMENT_THRESHOLDS.advance) {
    return { consecutiveHighScores: consecutiveHigh + 1, consecutiveLowScores: 0 };
  }
  if (avgScore < ADVANCEMENT_THRESHOLDS.repeat) {
    return { consecutiveHighScores: 0, consecutiveLowScores: consecutiveLow + 1 };
  }
  return { consecutiveHighScores: 0, consecutiveLowScores: 0 };
}
