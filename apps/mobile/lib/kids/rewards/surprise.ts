import type { SurpriseRewardType } from './types';

export const SURPRISE_CHANCE = 0.15;

export interface SurpriseRoll {
  type: SurpriseRewardType;
  amount: number;
  label: string;
  accessoryId?: string;
}

const SURPRISE_TABLE: { type: SurpriseRewardType; weight: number; min: number; max: number; label: string; accessoryId?: string }[] = [
  { type: 'coins', weight: 0.45, min: 10, max: 30, label: 'Sürpriz jeton!' },
  { type: 'bonus_xp', weight: 0.25, min: 10, max: 25, label: 'Bonus XP!' },
  { type: 'stickers', weight: 0.2, min: 1, max: 3, label: 'Sticker sürprizi!' },
  { type: 'accessory', weight: 0.1, min: 1, max: 1, label: 'Gizemli aksesuar!', accessoryId: 'star-hat' },
];

export function rollSurpriseReward(): SurpriseRoll | null {
  if (Math.random() > SURPRISE_CHANCE) return null;

  const roll = Math.random();
  let cumulative = 0;
  for (const entry of SURPRISE_TABLE) {
    cumulative += entry.weight;
    if (roll <= cumulative) {
      const amount = entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1));
      return {
        type: entry.type,
        amount,
        label: entry.label,
        accessoryId: entry.accessoryId,
      };
    }
  }
  return { type: 'coins', amount: 15, label: 'Sürpriz jeton!' };
}
