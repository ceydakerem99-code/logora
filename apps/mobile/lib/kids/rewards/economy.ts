import type { GameId } from '../games';

/** Soft progression — early rewards feel fast, late rewards slow */
export function applyProgressionMultiplier(childLevel: number, base: number): number {
  if (childLevel <= 3) return Math.round(base * 1.2);
  if (childLevel <= 7) return base;
  if (childLevel <= 12) return Math.round(base * 0.85);
  return Math.round(base * 0.75);
}

/** Mini-game session rewards by star performance (1=complete, 2=good, 3=perfect) */
export function calculateMiniGameRewards(sessionStars: number, childLevel: number, isBoss = false) {
  if (isBoss) {
    const coins = sessionStars >= 3 ? 200 : sessionStars >= 2 ? 150 : 100;
    return { coins: applyProgressionMultiplier(childLevel, coins), xp: 100 };
  }

  let coins: number;
  let xp: number;

  switch (sessionStars) {
    case 3:
      coins = 35 + Math.floor(Math.random() * 16); // 35–50
      xp = 30 + Math.floor(Math.random() * 11); // 30–40
      break;
    case 2:
      coins = 20 + Math.floor(Math.random() * 16); // 20–35
      xp = 22 + Math.floor(Math.random() * 9); // 22–30
      break;
    case 1:
    default:
      coins = 10 + Math.floor(Math.random() * 11); // 10–20
      xp = 15 + Math.floor(Math.random() * 8); // 15–22
      break;
  }

  return {
    coins: applyProgressionMultiplier(childLevel, coins),
    xp: applyProgressionMultiplier(childLevel, xp),
  };
}

/** Session reward calc — prefer miniGameConfig.calculateSessionRewards for games */
export function calculateSessionRewardsFromEconomy(sessionStars: number, childLevel = 1, isBoss = false) {
  const { coins, xp } = calculateMiniGameRewards(sessionStars, childLevel, isBoss);
  return { coins, xp, badgeProgress: sessionStars >= 3 ? 1 : 0 };
}

export const ECONOMY = {
  dailyLogin: { coins: 15, xp: 10 },
  hiddenQuest: { coins: 50, xp: 50 },
  storyChapter: { coins: 40, xp: 75 },
  dailyMission: { coins: 25, xp: 30 },
  sideQuest: { coinsMin: 5, coinsMax: 15, xpMin: 8, xpMax: 20 },
} as const;

export const GAME_COIN_UNLOCKS: Partial<Record<GameId, number>> = {
  'word-bridge': 80,
  'story-keeper': 120,
  'puzzle-boss': 200,
  'hidden-chest': 60,
  'rhythm-run': 90,
};
