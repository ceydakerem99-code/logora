import type { ReplayReward } from './types';

/** Replay rewards — reduced vs first play but still motivating */
export function calculateReplayReward(replayCount: number): ReplayReward {
  const base = Math.max(5, 15 - replayCount * 2);
  return {
    coins: base + Math.floor(Math.random() * 8),
    xp: Math.max(5, 10 - replayCount),
    label: replayCount === 0 ? 'İlk tamamlama!' : `Tekrar ${replayCount + 1}`,
  };
}

export const REPLAY_BONUS_CHEST_THRESHOLD = 3;
