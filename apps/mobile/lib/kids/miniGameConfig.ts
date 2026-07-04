import type { AgeGroup } from './ageConfig';
import { getPassScore } from './ageConfig';
import { calculateMiniGameRewards } from './rewards/economy';

/** Target session length ~1–2 minutes for 3-5, scales up by age */
export function getSessionRoundCount(basePrompts: number, ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5':
      return Math.min(Math.max(2, basePrompts - 1), 3);
    case '6-8':
      return Math.min(Math.max(3, basePrompts), 4);
    case '9-12':
      return Math.min(Math.max(4, basePrompts + 1), 5);
  }
}

/** Therapy advancement thresholds align with clinical progression */
export function getTherapyAdvanceThresholds() {
  return { repeat: 60, advance: 80 };
}

/** 0 = fail, 1–3 stars */
export function calculateRoundStars(score: number, ageGroup: AgeGroup): number {
  const pass = getPassScore(ageGroup);
  if (score < pass) return 0;
  if (score >= 90) return 3;
  if (score >= pass + 12) return 2;
  return 1;
}

export function calculateSessionStars(roundStars: number[]): number {
  if (roundStars.length === 0) return 0;
  const valid = roundStars.filter((s) => s > 0);
  if (valid.length === 0) return 0;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  return Math.max(1, Math.min(3, Math.round(avg)));
}

export function calculateSessionRewards(sessionStars: number, _roundsCompleted: number, childLevel = 1, isBoss = false) {
  const { coins, xp } = calculateMiniGameRewards(sessionStars, childLevel, isBoss);
  return { coins, xp, badgeProgress: sessionStars >= 3 ? 1 : 0 };
}

export const MASCOT_RETRY_MESSAGES = [
  'Sorun değil! Birlikte tekrar deneyelim.',
  'Harika deneme! Doğru örneği dinle ve tekrar söyle.',
  'Neredeyse! Bir kez daha denersen olacak.',
  'Maskotun seninle — tekrar dene!',
];

export const MASCOT_SUCCESS_MESSAGES = [
  'Muhteşem telaffuz!',
  'Harika söyledin!',
  'Süpersin, devam!',
  'Kristal enerjisi arttı!',
];
