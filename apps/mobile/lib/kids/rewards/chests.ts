import type { ChestRarity, ChestLoot } from './types';

export const CHEST_RARITY_WEIGHTS: Record<ChestRarity, number> = {
  common: 0.55,
  rare: 0.28,
  epic: 0.12,
  legendary: 0.05,
};

export const CHEST_LOOT_TABLE: Record<ChestRarity, Omit<ChestLoot, 'rarity' | 'label'>> = {
  common: { coins: 20, xp: 10, crystals: 2 },
  rare: { coins: 45, xp: 25, crystals: 3 },
  epic: { coins: 75, xp: 40, crystals: 5, bonusAccessory: 'star-hat' },
  legendary: { coins: 100, xp: 60, crystals: 8, bonusAccessory: 'crown' },
};

export const CHEST_RARITY_LABELS: Record<ChestRarity, string> = {
  common: 'Sıradan',
  rare: 'Nadir',
  epic: 'Epik',
  legendary: 'Efsanevi',
};

export const CHEST_RARITY_COLORS: Record<ChestRarity, string> = {
  common: '#9CA3AF',
  rare: '#3B82F6',
  epic: '#A855F7',
  legendary: '#F59E0B',
};

/** Map hidden chest IDs to base rarity */
export const CHEST_RARITY_MAP: Record<string, ChestRarity> = {
  'whisper-forest-chest-1': 'common',
  'whisper-forest-chest-2': 'common',
  'space-echo-chest-1': 'rare',
  'bubble-ocean-chest-1': 'common',
  'candy-kingdom-chest-1': 'rare',
  'magic-library-chest-1': 'epic',
  'dream-mountain-chest-1': 'legendary',
  'reward-island-chest-1': 'rare',
};

export function rollChestRarity(chestId?: string): ChestRarity {
  if (chestId && CHEST_RARITY_MAP[chestId]) {
    return CHEST_RARITY_MAP[chestId];
  }
  const roll = Math.random();
  let cumulative = 0;
  for (const [rarity, weight] of Object.entries(CHEST_RARITY_WEIGHTS) as [ChestRarity, number][]) {
    cumulative += weight;
    if (roll <= cumulative) return rarity;
  }
  return 'common';
}

export function rollChestLoot(chestId?: string): ChestLoot {
  const rarity = rollChestRarity(chestId);
  const base = CHEST_LOOT_TABLE[rarity];
  const variance = rarity === 'legendary' ? 0 : Math.floor(Math.random() * 15);

  return {
    rarity,
    coins: base.coins + variance,
    xp: base.xp + Math.floor(variance / 2),
    crystals: base.crystals,
    bonusAccessory: base.bonusAccessory,
    label: `${CHEST_RARITY_LABELS[rarity]} Sandık!`,
  };
}
