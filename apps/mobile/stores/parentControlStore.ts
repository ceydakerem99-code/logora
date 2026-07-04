import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';
import type { GameId } from '../lib/kids/games';
import type { WorldId } from '../lib/kids/worlds';
import type { TherapyDisorder } from '../lib/kids/therapy/types';
import {
  createDefaultChildSettings,
  type ChildParentSettings,
  type TherapyGoalId,
  type ScreenTimeOption,
  type ContentControlSettings,
  type RewardControlSettings,
  type SafeModeSettings,
  type ParentNotificationPrefs,
} from '../lib/parent/types';
import { goalsToDisorder } from '../lib/parent/goals';
import { useTherapyProgressStore } from './therapyProgressStore';

const KEY = (childId: string) => `parent_control_${childId}`;

interface ParentControlState {
  settingsByChild: Record<string, ChildParentSettings>;
  activeChildId: string | null;

  loadForChild: (childId: string) => Promise<ChildParentSettings>;
  getSettings: (childId: string) => ChildParentSettings;
  saveSettings: (childId: string, settings: ChildParentSettings) => Promise<void>;

  setTherapyGoals: (childId: string, goals: TherapyGoalId[]) => Promise<void>;
  setScreenTimeLimit: (childId: string, minutes: ScreenTimeOption, enabled?: boolean) => Promise<void>;
  updateContentControl: (childId: string, patch: Partial<ContentControlSettings>) => Promise<void>;
  toggleGameLock: (childId: string, gameId: GameId, locked: boolean) => Promise<void>;
  toggleWorldLock: (childId: string, worldId: WorldId, locked: boolean) => Promise<void>;
  updateRewardControl: (childId: string, patch: Partial<RewardControlSettings>) => Promise<void>;
  updateSafeMode: (childId: string, patch: Partial<SafeModeSettings>) => Promise<void>;
  updateNotificationPrefs: (childId: string, patch: Partial<ParentNotificationPrefs>) => Promise<void>;

  isGameAllowed: (childId: string, gameId: GameId) => boolean;
  isWorldAllowed: (childId: string, worldId: WorldId) => boolean;
  isStoryAllowed: (childId: string) => boolean;
  isRewardIslandAllowed: (childId: string) => boolean;
  isSponsorRewardsVisible: (childId: string) => boolean;
  isCommunityAllowed: (childId: string) => boolean;
  isSafeModeActive: (childId: string) => boolean;
  canSpendCoins: (childId: string, amount: number, spentToday: number) => boolean;
}

async function loadSettings(childId: string): Promise<ChildParentSettings> {
  try {
    const raw = await SecureStore.getItemAsync(KEY(childId));
    if (raw) return { ...createDefaultChildSettings(childId), ...JSON.parse(raw) };
  } catch {
    /* fallback */
  }
  return createDefaultChildSettings(childId);
}

export const useParentControlStore = create<ParentControlState>((set, get) => ({
  settingsByChild: {},
  activeChildId: null,

  loadForChild: async (childId) => {
    const settings = await loadSettings(childId);
    set((s) => ({
      settingsByChild: { ...s.settingsByChild, [childId]: settings },
      activeChildId: childId,
    }));
    return settings;
  },

  getSettings: (childId) => {
    return get().settingsByChild[childId] ?? createDefaultChildSettings(childId);
  },

  saveSettings: async (childId, settings) => {
    set((s) => ({ settingsByChild: { ...s.settingsByChild, [childId]: settings } }));
    await SecureStore.setItemAsync(KEY(childId), JSON.stringify(settings));
  },

  setTherapyGoals: async (childId, goals) => {
    const settings = { ...get().getSettings(childId), therapyGoals: goals };
    const disorder = goalsToDisorder(goals) as TherapyDisorder;
    settings.disorder = disorder;
    await get().saveSettings(childId, settings);
    await useTherapyProgressStore.getState().setDisorder(childId, disorder);
  },

  setScreenTimeLimit: async (childId, minutes, enabled) => {
    const settings = {
      ...get().getSettings(childId),
      screenTimeLimitMinutes: minutes,
      ...(enabled !== undefined ? { screenTimeEnabled: enabled } : {}),
    };
    await get().saveSettings(childId, settings);
    await supabase.from('child_profiles').update({ screen_time_limit: minutes }).eq('id', childId);
  },

  updateContentControl: async (childId, patch) => {
    const settings = {
      ...get().getSettings(childId),
      contentControl: { ...get().getSettings(childId).contentControl, ...patch },
    };
    await get().saveSettings(childId, settings);
  },

  toggleGameLock: async (childId, gameId, locked) => {
    const cc = get().getSettings(childId).contentControl;
    const lockedGames = locked
      ? [...new Set([...cc.lockedGames, gameId])]
      : cc.lockedGames.filter((g) => g !== gameId);
    await get().updateContentControl(childId, { lockedGames });
  },

  toggleWorldLock: async (childId, worldId, locked) => {
    const cc = get().getSettings(childId).contentControl;
    const lockedWorlds = locked
      ? [...new Set([...cc.lockedWorlds, worldId])]
      : cc.lockedWorlds.filter((w) => w !== worldId);
    await get().updateContentControl(childId, { lockedWorlds });
  },

  updateRewardControl: async (childId, patch) => {
    const settings = {
      ...get().getSettings(childId),
      rewardControl: { ...get().getSettings(childId).rewardControl, ...patch },
    };
    await get().saveSettings(childId, settings);
  },

  updateSafeMode: async (childId, patch) => {
    const settings = {
      ...get().getSettings(childId),
      safeMode: { ...get().getSettings(childId).safeMode, ...patch },
    };
    await get().saveSettings(childId, settings);
  },

  updateNotificationPrefs: async (childId, patch) => {
    const settings = {
      ...get().getSettings(childId),
      notifications: { ...get().getSettings(childId).notifications, ...patch },
    };
    await get().saveSettings(childId, settings);
  },

  isGameAllowed: (childId, gameId) => !get().getSettings(childId).contentControl.lockedGames.includes(gameId),
  isWorldAllowed: (childId, worldId) => !get().getSettings(childId).contentControl.lockedWorlds.includes(worldId),
  isStoryAllowed: (childId) => !get().getSettings(childId).contentControl.storyProgressionLocked,
  isRewardIslandAllowed: (childId) => !get().getSettings(childId).contentControl.rewardIslandLocked,
  isSponsorRewardsVisible: (childId) => get().getSettings(childId).contentControl.sponsorRewardsVisible,
  isCommunityAllowed: (childId) => get().getSettings(childId).contentControl.communityAccess,
  isSafeModeActive: (childId) => get().getSettings(childId).safeMode.enabled,

  canSpendCoins: (childId, amount, spentToday) => {
    const rc = get().getSettings(childId).rewardControl;
    if (rc.parentApprovalRequired) return false;
    return spentToday + amount <= rc.maxDailyCoinSpend;
  },
}));
