import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { WorldId } from '../lib/kids/worlds';
import { STORY_FINALE } from '../lib/kids/story/ending';
import { getLoreById } from '../lib/kids/story/lore';
import { calculateReplayReward } from '../lib/kids/story/replay';

const KEY = (childId: string, suffix: string) => `story_${suffix}_${childId}`;

interface StoryState {
  seenCutscenes: string[];
  unlockedLore: string[];
  worldReplayCounts: Record<string, number>;
  storyComplete: boolean;
  finaleSeen: boolean;
  introShownForWorlds: WorldId[];

  loadForChild: (childId: string) => Promise<void>;
  markCutsceneSeen: (childId: string, cutsceneId: string) => Promise<void>;
  hasSeenCutscene: (cutsceneId: string) => boolean;
  shouldShowIntro: (worldId: WorldId) => boolean;
  markIntroShown: (childId: string, worldId: WorldId) => Promise<void>;
  unlockLore: (childId: string, loreId: string) => Promise<boolean>;
  isLoreUnlocked: (loreId: string) => boolean;
  recordWorldReplay: (childId: string, worldId: WorldId) => ReturnType<typeof calculateReplayReward>;
  markStoryComplete: (childId: string) => Promise<void>;
  markFinaleSeen: (childId: string) => Promise<void>;
  getFinaleRewards: () => typeof STORY_FINALE.rewards;
}

export const useStoryStore = create<StoryState>((set, get) => ({
  seenCutscenes: [],
  unlockedLore: [],
  worldReplayCounts: {},
  storyComplete: false,
  finaleSeen: false,
  introShownForWorlds: [],

  loadForChild: async (childId) => {
    const [seen, lore, replays, complete, finale, intros] = await Promise.all([
      loadJson<string[]>(KEY(childId, 'cutscenes'), []),
      loadJson<string[]>(KEY(childId, 'lore'), []),
      loadJson<Record<string, number>>(KEY(childId, 'replays'), {}),
      loadJson<boolean>(KEY(childId, 'complete'), false),
      loadJson<boolean>(KEY(childId, 'finale'), false),
      loadJson<WorldId[]>(KEY(childId, 'intros'), []),
    ]);
    set({
      seenCutscenes: seen,
      unlockedLore: lore,
      worldReplayCounts: replays,
      storyComplete: complete,
      finaleSeen: finale,
      introShownForWorlds: intros,
    });
  },

  markCutsceneSeen: async (childId, cutsceneId) => {
    const seen = [...new Set([...get().seenCutscenes, cutsceneId])];
    set({ seenCutscenes: seen });
    await saveJson(KEY(childId, 'cutscenes'), seen);
  },

  hasSeenCutscene: (cutsceneId) => get().seenCutscenes.includes(cutsceneId),

  shouldShowIntro: (worldId) => !get().introShownForWorlds.includes(worldId),

  markIntroShown: async (childId, worldId) => {
    const intros = [...new Set([...get().introShownForWorlds, worldId])];
    set({ introShownForWorlds: intros });
    await saveJson(KEY(childId, 'intros'), intros);
  },

  unlockLore: async (childId, loreId) => {
    if (get().unlockedLore.includes(loreId)) return false;
    const lore = [...get().unlockedLore, loreId];
    set({ unlockedLore: lore });
    await saveJson(KEY(childId, 'lore'), lore);
    return true;
  },

  isLoreUnlocked: (loreId) => get().unlockedLore.includes(loreId),

  recordWorldReplay: (childId, worldId) => {
    const counts = { ...get().worldReplayCounts };
    const count = counts[worldId] ?? 0;
    counts[worldId] = count + 1;
    set({ worldReplayCounts: counts });
    saveJson(KEY(childId, 'replays'), counts);
    return calculateReplayReward(count);
  },

  markStoryComplete: async (childId) => {
    set({ storyComplete: true });
    await saveJson(KEY(childId, 'complete'), true);
  },

  markFinaleSeen: async (childId) => {
    set({ finaleSeen: true });
    await saveJson(KEY(childId, 'finale'), true);
  },

  getFinaleRewards: () => STORY_FINALE.rewards,
}));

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
