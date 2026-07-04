export type ChestRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type BadgeCategory = 'speech' | 'consistency' | 'exploration' | 'story';

export type DailyQuestType =
  | 'mini_games'
  | 'hidden_chest'
  | 'speech_task'
  | 'earn_coins'
  | 'perfect_score'
  | 'login';

export type SurpriseRewardType = 'coins' | 'stickers' | 'accessory' | 'bonus_xp';

export interface RewardGrant {
  coins?: number;
  xp?: number;
  crystals?: number;
  badgeId?: string;
  accessoryId?: string;
  label: string;
}

export interface RewardTransaction {
  id: string;
  childId: string;
  type: 'earn' | 'spend';
  amount: number;
  currency: 'coins' | 'xp' | 'crystals';
  source: string;
  timestamp: string;
}

export interface ChildRewardStats {
  gamesCompleted: number;
  perfectSessions: number;
  chestsFound: number;
  bossWins: number;
  storyChapters: number;
  coinsEarnedTotal: number;
  coinsSpentTotal: number;
  highestScore: number;
  lastLoginDate: string | null;
  currentStreak: number;
  longestStreak: number;
  weeklyStreak: number;
  monthlyStreak: number;
}

export interface ChestLoot {
  rarity: ChestRarity;
  coins: number;
  xp: number;
  crystals: number;
  bonusAccessory?: string;
  label: string;
}

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  category: 'toy' | 'coloring' | 'accessory' | 'cosmetic' | 'game';
  unlockLevel?: number;
  description?: string;
}

export interface SponsorRewardItem {
  id: string;
  name: string;
  emoji: string;
  sponsor: string;
  coinCost: number;
  stock: number;
  description: string;
}

export interface DailyQuestTemplate {
  id: string;
  type: DailyQuestType;
  title: string;
  description: string;
  target: number;
  coinReward: number;
  xpReward: number;
  emoji: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  icon: string;
  category: BadgeCategory;
  description: string;
  coinReward: number;
  /** Maps to achievement requirement_type when synced with DB */
  requirementType: string;
  requirementValue: number;
}
