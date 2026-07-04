import type { ChestRarity, ChestLoot } from '../../../lib/kids/rewards';
import { CHEST_LOOT_TABLE, CHEST_RARITY_LABELS } from '../../../lib/kids/rewards';

export const HERO_CHEST_COSTS: Record<ChestRarity, number> = {
  common: 25,
  rare: 50,
  epic: 90,
  legendary: 150,
};

export const RARITY_ORDER: ChestRarity[] = ['common', 'rare', 'epic', 'legendary'];

export const RARITY_EMOJI: Record<ChestRarity, string> = {
  common: '📦',
  rare: '💎',
  epic: '🔮',
  legendary: '👑',
};

export { CHEST_RARITY_LABELS as RARITY_LABELS };

export const SECTION_THEMES = {
  toys: { emoji: '🧸', title: 'Oyuncak Dükkanı', subtitle: 'Sihirli oyuncakları topla!', colors: ['#F472B6', '#EC4899'] as [string, string] },
  coloring: { emoji: '🎨', title: 'Boyama Evi', subtitle: 'Boyama kitaplarını aç!', colors: ['#60A5FA', '#3B82F6'] as [string, string] },
  accessories: { emoji: '👑', title: 'Aksesuar Dükkanı', subtitle: 'Maskotunu giydir!', colors: ['#A78BFA', '#7C3AED'] as [string, string] },
  mystery: { emoji: '🕳️', title: 'Gizem Mağarası', subtitle: 'Rastgele ödüller için çevir!', colors: ['#34D399', '#059669'] as [string, string] },
  sponsor: { emoji: '🎁', title: 'Sponsor Hediyeleri', subtitle: 'Gerçek dünya hazineleri!', colors: ['#FBBF24', '#F59E0B'] as [string, string] },
} as const;

export type RewardSectionId = keyof typeof SECTION_THEMES;

export const WHEEL_SPIN_COST = 50;

export const WHEEL_REWARDS = [20, 15, 50, 0, 30, 25, 15, 0] as const;

export function buildHeroLoot(rarity: ChestRarity): ChestLoot {
  const base = CHEST_LOOT_TABLE[rarity];
  const variance = rarity === 'legendary' ? 0 : Math.floor(Math.random() * 12);
  return {
    rarity,
    coins: base.coins + variance,
    xp: base.xp + Math.floor(variance / 2),
    crystals: base.crystals,
    bonusAccessory: base.bonusAccessory,
    label: `${CHEST_RARITY_LABELS[rarity]} Hazine!`,
  };
}
