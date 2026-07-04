import type { RewardGrant } from '../../../lib/kids/rewards/types';

export interface SessionSummaryData {
  gameTitle: string;
  sessionStars: number;
  pronunciationScore: number;
  fluencyScore: number;
  coinsEarned: number;
  xpEarned: number;
  rewards: RewardGrant[];
}

export function parseSessionSummaryParams(
  params: Record<string, string | string[] | undefined>,
): SessionSummaryData {
  const num = (key: string, fallback: number) => {
    const v = params[key];
    const raw = Array.isArray(v) ? v[0] : v;
    const n = parseInt(raw ?? '', 10);
    return Number.isFinite(n) ? n : fallback;
  };
  let rewards: RewardGrant[] = [];
  try {
    const raw = params.rewardsJson;
    const json = Array.isArray(raw) ? raw[0] : raw;
    if (json) rewards = JSON.parse(json) as RewardGrant[];
  } catch {
    rewards = [];
  }
  return {
    gameTitle: String(Array.isArray(params.gameTitle) ? params.gameTitle[0] : params.gameTitle ?? 'Oyun'),
    sessionStars: num('sessionStars', 2),
    pronunciationScore: num('pronunciationScore', 0),
    fluencyScore: num('fluencyScore', 0),
    coinsEarned: num('coinsEarned', 0),
    xpEarned: num('xpEarned', 0),
    rewards,
  };
}

export function buildDefaultRewards(coins: number, xp: number, stars: number): RewardGrant[] {
  const items: RewardGrant[] = [];
  if (coins > 0) items.push({ coins, label: `${coins} jeton` });
  if (xp > 0) items.push({ xp, label: `${xp} XP` });
  if (stars >= 3) items.push({ label: 'Mükemmel seans rozeti ilerlemesi' });
  return items;
}

export function getCelebrationMessage(stars: number): string {
  if (stars >= 3) return 'Mükemmel yıldızlar! Sen bir konuşma süperstarısın!';
  if (stars >= 2) return 'Harika iş! Sesin parlamaya devam etsin!';
  return 'Güzel çaba! Her deneme seni daha güçlü yapıyor!';
}
