import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';
import type { GameId } from '../lib/kids/games';
import {
  calculateMiniGameRewards,
  ECONOMY,
  rollChestLoot,
  rollSurpriseReward,
  evaluateBadges,
  generateDailyQuests,
  getStreakRewardForDay,
  computeNextStreak,
  updateStreakStats,
  getBadgeById,
  getEngagementRate,
  type ChildRewardStats,
  type RewardTransaction,
  type RewardGrant,
  type ChestLoot,
  type DailyQuestTemplate,
  type SurpriseRoll,
} from '../lib/kids/rewards';
import { STORY_FINALE } from '../lib/kids/story/ending';

const STATS_KEY = (id: string) => `reward_stats_${id}`;
const BADGES_KEY = (id: string) => `reward_badges_${id}`;
const QUESTS_KEY = (id: string, date: string) => `daily_quests_${id}_${date}`;
const TX_KEY = (id: string) => `reward_tx_${id}`;
const OWNED_KEY = (id: string) => `reward_owned_${id}`;

interface DailyQuestProgress {
  questId: string;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

interface RewardState {
  stats: ChildRewardStats;
  unlockedBadges: string[];
  dailyQuests: DailyQuestTemplate[];
  dailyQuestProgress: DailyQuestProgress[];
  transactions: RewardTransaction[];
  ownedShopItems: string[];
  lastSurprise: SurpriseRoll | null;
  pendingChestLoot: ChestLoot | null;
  activeChildId: string | null;

  loadForChild: (childId: string) => Promise<void>;
  processDailyLogin: (childId: string, addCoins: (id: string, n: number) => Promise<void>, addXP: (id: string, n: number) => Promise<void>) => Promise<RewardGrant[]>;
  grantMiniGameSession: (
    childId: string,
    sessionStars: number,
    childLevel: number,
    gameId: GameId,
    addCoins: (id: string, n: number) => Promise<void>,
    addXP: (id: string, n: number) => Promise<void>,
  ) => Promise<{ grants: RewardGrant[]; surprise: SurpriseRoll | null }>;
  openChest: (childId: string, chestId: string) => ChestLoot;
  claimDailyQuest: (childId: string, questId: string, addCoins: (id: string, n: number) => Promise<void>, addXP: (id: string, n: number) => Promise<void>) => Promise<RewardGrant | null>;
  incrementQuestProgress: (type: string, amount?: number) => void;
  spendCoins: (childId: string, amount: number, source: string) => void;
  recordEarn: (childId: string, amount: number, source: string) => void;
  purchaseItem: (itemId: string) => boolean;
  ownsItem: (itemId: string) => boolean;
  clearPendingChest: () => void;
  clearLastSurprise: () => void;
  grantStoryFinale: (
    childId: string,
    addCoins: (id: string, n: number) => Promise<void>,
    addXP: (id: string, n: number) => Promise<void>,
  ) => Promise<RewardGrant[]>;
  getParentSummary: () => {
    coinsEarned: number;
    coinsSpent: number;
    streak: number;
    badges: number;
    engagementRate: number;
  };
}

const DEFAULT_STATS: ChildRewardStats = {
  gamesCompleted: 0,
  perfectSessions: 0,
  chestsFound: 0,
  bossWins: 0,
  storyChapters: 0,
  coinsEarnedTotal: 0,
  coinsSpentTotal: 0,
  highestScore: 0,
  lastLoginDate: null,
  currentStreak: 0,
  longestStreak: 0,
  weeklyStreak: 0,
  monthlyStreak: 0,
};

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function saveJson(key: string, value: unknown) {
  await SecureStore.setItemAsync(key, JSON.stringify(value));
}

export const useRewardStore = create<RewardState>((set, get) => ({
  stats: DEFAULT_STATS,
  unlockedBadges: [],
  dailyQuests: [],
  dailyQuestProgress: [],
  transactions: [],
  ownedShopItems: [],
  lastSurprise: null,
  pendingChestLoot: null,
  activeChildId: null,

  loadForChild: async (childId) => {
    const today = new Date().toISOString().split('T')[0];
    const [stats, badges, owned, txs] = await Promise.all([
      loadJson(STATS_KEY(childId), DEFAULT_STATS),
      loadJson<string[]>(BADGES_KEY(childId), []),
      loadJson<string[]>(OWNED_KEY(childId), ['page-1']),
      loadJson<RewardTransaction[]>(TX_KEY(childId), []),
    ]);

    const quests = generateDailyQuests(childId, today);
    const progressRaw = await loadJson<DailyQuestProgress[]>(QUESTS_KEY(childId, today), []);
    const progress = quests.map((q) => {
      const existing = progressRaw.find((p) => p.questId === q.id);
      return existing ?? { questId: q.id, progress: 0, completed: false, claimed: false };
    });

    set({ stats, unlockedBadges: badges, ownedShopItems: owned, transactions: txs, dailyQuests: quests, dailyQuestProgress: progress, activeChildId: childId });
  },

  processDailyLogin: async (childId, addCoins, addXP) => {
    const today = new Date().toISOString().split('T')[0];
    const stats = { ...get().stats };
    const grants: RewardGrant[] = [];

    const { isNewDay, streakBroken } = updateStreakStats(stats.lastLoginDate, today);

    if (isNewDay) {
      const next = computeNextStreak(stats.currentStreak, stats.longestStreak, streakBroken, true);
      stats.currentStreak = next.current;
      stats.longestStreak = next.longest;
      stats.lastLoginDate = today;

      await addCoins(childId, ECONOMY.dailyLogin.coins);
      await addXP(childId, ECONOMY.dailyLogin.xp);
      stats.coinsEarnedTotal += ECONOMY.dailyLogin.coins;
      grants.push({ coins: ECONOMY.dailyLogin.coins, xp: ECONOMY.dailyLogin.xp, label: 'Günlük giriş bonusu!' });

      const streakReward = getStreakRewardForDay(stats.currentStreak);
      if (streakReward) {
        await addCoins(childId, streakReward.coins);
        await addXP(childId, streakReward.xp);
        stats.coinsEarnedTotal += streakReward.coins;
        grants.push({ coins: streakReward.coins, xp: streakReward.xp, label: streakReward.label });
        if (streakReward.badgeId) grants.push({ badgeId: streakReward.badgeId, label: 'Seri rozeti!' });
      }

      get().incrementQuestProgress('login', 1);
    }

    set({ stats });
    await saveJson(STATS_KEY(childId), stats);
    return grants;
  },

  grantMiniGameSession: async (childId, sessionStars, childLevel, gameId, addCoins, addXP) => {
    const isBoss = gameId === 'puzzle-boss';
    const { coins, xp } = calculateMiniGameRewards(sessionStars, childLevel, isBoss);
    const stats = { ...get().stats };
    stats.gamesCompleted += 1;
    if (sessionStars >= 3) stats.perfectSessions += 1;
    if (isBoss && sessionStars > 0) stats.bossWins += 1;
    stats.coinsEarnedTotal += coins;

    await addCoins(childId, coins);
    await addXP(childId, xp);

    const grants: RewardGrant[] = [{ coins, xp, label: 'Mini oyun ödülü' }];

    const surprise = rollSurpriseReward();
    if (surprise) {
      if (surprise.type === 'coins') {
        await addCoins(childId, surprise.amount);
        stats.coinsEarnedTotal += surprise.amount;
        grants.push({ coins: surprise.amount, label: surprise.label });
      } else if (surprise.type === 'bonus_xp') {
        await addXP(childId, surprise.amount);
        grants.push({ xp: surprise.amount, label: surprise.label });
      } else {
        grants.push({ label: surprise.label, accessoryId: surprise.accessoryId });
      }
      set({ lastSurprise: surprise });
    }

    const newBadges = evaluateBadges(stats, get().unlockedBadges, { gameId });
    const unlocked = [...get().unlockedBadges];
    for (const b of newBadges) {
      unlocked.push(b.badgeId);
      const def = getBadgeById(b.badgeId);
      if (def) {
        await addCoins(childId, def.coinReward);
        stats.coinsEarnedTotal += def.coinReward;
        grants.push({ coins: def.coinReward, badgeId: b.badgeId, label: `${def.name} rozeti!` });
      }
    }

    set({ stats, unlockedBadges: unlocked });
    await saveJson(STATS_KEY(childId), stats);
    await saveJson(BADGES_KEY(childId), unlocked);

    get().incrementQuestProgress('mini_games', 1);
    if (sessionStars >= 3) get().incrementQuestProgress('perfect_score', 1);
    get().incrementQuestProgress('earn_coins', coins);

    const tx: RewardTransaction = {
      id: `${Date.now()}`,
      childId,
      type: 'earn',
      amount: coins,
      currency: 'coins',
      source: `mini_game:${gameId}`,
      timestamp: new Date().toISOString(),
    };
    const txs = [tx, ...get().transactions].slice(0, 50);
    set({ transactions: txs });
    await saveJson(TX_KEY(childId), txs);

    return { grants, surprise };
  },

  openChest: (childId, chestId) => {
    const loot = rollChestLoot(chestId);
    const stats = { ...get().stats };
    stats.chestsFound += 1;
    stats.coinsEarnedTotal += loot.coins;
    set({ stats, pendingChestLoot: loot });
    saveJson(STATS_KEY(childId), stats);
    get().incrementQuestProgress('hidden_chest', 1);
    get().incrementQuestProgress('earn_coins', loot.coins);
    return loot;
  },

  claimDailyQuest: async (childId, questId, addCoins, addXP) => {
    const quest = get().dailyQuests.find((q) => q.id === questId);
    const prog = get().dailyQuestProgress.find((p) => p.questId === questId);
    if (!quest || !prog || !prog.completed || prog.claimed) return null;

    await addCoins(childId, quest.coinReward);
    await addXP(childId, quest.xpReward);

    const stats = { ...get().stats };
    stats.coinsEarnedTotal += quest.coinReward;

    const updated = get().dailyQuestProgress.map((p) =>
      p.questId === questId ? { ...p, claimed: true } : p,
    );

    set({ dailyQuestProgress: updated, stats });
    const today = new Date().toISOString().split('T')[0];
    await saveJson(QUESTS_KEY(childId, today), updated);
    await saveJson(STATS_KEY(childId), stats);

    return { coins: quest.coinReward, xp: quest.xpReward, label: quest.title };
  },

  incrementQuestProgress: (type, amount = 1) => {
    const quests = get().dailyQuests;
    const updated = get().dailyQuestProgress.map((p) => {
      const quest = quests.find((q) => q.id === p.questId);
      if (!quest || quest.type !== type || p.completed) return p;
      const progress = Math.min(p.progress + amount, quest.target);
      return { ...p, progress, completed: progress >= quest.target };
    });
    set({ dailyQuestProgress: updated });
    const childId = get().activeChildId;
    if (childId) {
      const today = new Date().toISOString().split('T')[0];
      saveJson(QUESTS_KEY(childId, today), updated);
    }
  },

  spendCoins: (childId, amount, source) => {
    const stats = { ...get().stats };
    stats.coinsSpentTotal += amount;
    set({ stats });
    saveJson(STATS_KEY(childId), stats);
    const tx: RewardTransaction = {
      id: `${Date.now()}`,
      childId,
      type: 'spend',
      amount,
      currency: 'coins',
      source,
      timestamp: new Date().toISOString(),
    };
    const txs = [tx, ...get().transactions].slice(0, 50);
    set({ transactions: txs });
    saveJson(TX_KEY(childId), txs);
  },

  recordEarn: (childId, amount, source) => {
    const stats = { ...get().stats };
    stats.coinsEarnedTotal += amount;
    set({ stats });
    saveJson(STATS_KEY(childId), stats);
    get().incrementQuestProgress('earn_coins', amount);
  },

  purchaseItem: (itemId) => {
    const owned = get().ownedShopItems;
    if (owned.includes(itemId)) return true;
    set({ ownedShopItems: [...owned, itemId] });
    return false;
  },

  ownsItem: (itemId) => get().ownedShopItems.includes(itemId),

  clearPendingChest: () => set({ pendingChestLoot: null }),
  clearLastSurprise: () => set({ lastSurprise: null }),

  grantStoryFinale: async (childId, addCoins, addXP) => {
    const { coins, xp, badgeId } = STORY_FINALE.rewards;
    const grants: RewardGrant[] = [];

    await addCoins(childId, coins);
    await addXP(childId, xp);
    grants.push({ coins, xp, label: 'Ana hikaye tamamlandı!' });

    const unlocked = [...get().unlockedBadges];
    if (!unlocked.includes(badgeId)) {
      unlocked.push(badgeId);
      const def = getBadgeById(badgeId);
      if (def) {
        await addCoins(childId, def.coinReward);
        grants.push({ badgeId, coins: def.coinReward, label: `${def.name} rozeti!` });
      }
    }

    const loot = rollChestLoot('dream-mountain-chest-1');
    set({ pendingChestLoot: loot, unlockedBadges: unlocked });
    await saveJson(BADGES_KEY(childId), unlocked);
    grants.push({ label: 'Efsanevi sandık açıldı!', coins: loot.coins, xp: loot.xp });

    return grants;
  },

  getParentSummary: () => {
    const stats = get().stats;
    return {
      coinsEarned: stats.coinsEarnedTotal,
      coinsSpent: stats.coinsSpentTotal,
      streak: stats.currentStreak,
      badges: get().unlockedBadges.length,
      engagementRate: getEngagementRate(stats),
    };
  },
}));
