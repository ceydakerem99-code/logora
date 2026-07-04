import { create } from 'zustand';
import { KIDS_GAMES, type GameId } from '../lib/kids/games';
import { getWorld, getNextStoryWorld, type WorldId } from '../lib/kids/worlds';
import { canUnlockWorld, computeWorldProgress } from '../lib/kids/worldProgression';
import { getChest } from '../lib/kids/hiddenRewards';

export interface WorldCompletionEvent {
  worldId: WorldId;
  cutscene: string;
  crystalName: string;
  crystalEmoji: string;
  nextWorldId: WorldId | null;
}

interface KidsProgressState {
  crystals: number;
  storyChapter: number;
  unlockedWorlds: WorldId[];
  completedWorlds: WorldId[];
  recoveredCrystals: string[];
  unlockedGames: GameId[];
  foundChests: string[];
  completedSideQuests: string[];
  completedGames: Record<string, number>;
  seenCutscenes: string[];
  coloringPagesUnlocked: string[];
  pendingCompletion: WorldCompletionEvent | null;

  isWorldUnlocked: (worldId: WorldId, childLevel: number) => boolean;
  isWorldComplete: (worldId: WorldId) => boolean;
  getWorldProgress: (worldId: WorldId) => ReturnType<typeof computeWorldProgress>;
  isGameUnlocked: (gameId: GameId, childLevel: number) => boolean;
  completeGame: (gameId: GameId, score: number) => WorldCompletionEvent | null;
  findChest: (chestId: string) => boolean;
  completeSideQuest: (questId: string) => boolean;
  recoverWorldCrystal: (worldId: WorldId) => WorldCompletionEvent | null;
  clearPendingCompletion: () => void;
  unlockColoringPage: (pageId: string) => void;
  markCutsceneSeen: (worldId: WorldId) => void;
}

const DEFAULT_WORLDS: WorldId[] = ['whisper-forest', 'reward-island'];
const DEFAULT_GAMES: GameId[] = ['crystal-match', 'lost-letter', 'paint-words'];

function tryCompleteWorld(
  worldId: WorldId,
  state: Pick<KidsProgressState, 'completedGames' | 'foundChests' | 'completedSideQuests' | 'recoveredCrystals' | 'completedWorlds' | 'unlockedWorlds' | 'crystals' | 'storyChapter'>,
): { updates: Partial<KidsProgressState>; event: WorldCompletionEvent | null } {
  const world = getWorld(worldId);
  if (world.isRewardHub || state.completedWorlds.includes(worldId)) {
    return { updates: {}, event: null };
  }

  const progress = computeWorldProgress(
    worldId,
    state.completedGames,
    state.foundChests,
    state.completedSideQuests,
    state.recoveredCrystals,
  );

  if (!progress.isComplete) {
    return { updates: {}, event: null };
  }

  const nextWorldId = getNextStoryWorld(worldId);
  const newUnlocked = [...state.unlockedWorlds];
  if (nextWorldId && !newUnlocked.includes(nextWorldId)) {
    newUnlocked.push(nextWorldId);
  }

  const event: WorldCompletionEvent = {
    worldId,
    cutscene: world.completionCutscene,
    crystalName: world.majorCrystal.name,
    crystalEmoji: world.majorCrystal.emoji,
    nextWorldId,
  };

  return {
    updates: {
      completedWorlds: [...state.completedWorlds, worldId],
      unlockedWorlds: newUnlocked,
      storyChapter: Math.min(state.storyChapter + 1, 6),
      crystals: state.crystals + 10,
    },
    event,
  };
}

export const useKidsProgressStore = create<KidsProgressState>((set, get) => ({
  crystals: 0,
  storyChapter: 1,
  unlockedWorlds: DEFAULT_WORLDS,
  completedWorlds: [],
  recoveredCrystals: [],
  unlockedGames: DEFAULT_GAMES,
  foundChests: [],
  completedSideQuests: [],
  completedGames: {},
  seenCutscenes: [],
  coloringPagesUnlocked: ['page-1'],
  pendingCompletion: null,

  isWorldUnlocked: (worldId, childLevel) => {
    const s = get();
    return canUnlockWorld(worldId, childLevel, s.unlockedWorlds, s.completedWorlds);
  },

  isWorldComplete: (worldId) => get().completedWorlds.includes(worldId),

  getWorldProgress: (worldId) => {
    const s = get();
    return computeWorldProgress(
      worldId,
      s.completedGames,
      s.foundChests,
      s.completedSideQuests,
      s.recoveredCrystals,
    );
  },

  isGameUnlocked: (gameId, childLevel) => {
    const { unlockedGames, unlockedWorlds, completedWorlds } = get();
    const game = KIDS_GAMES.find((g) => g.id === gameId);
    if (!game) return false;
    if (!canUnlockWorld(game.worldId, childLevel, unlockedWorlds, completedWorlds)) return false;
    if (unlockedGames.includes(gameId)) return true;
    return childLevel >= (game.unlockLevel ?? 99);
  },

  completeGame: (gameId, score) => {
    const state = get();
    const game = KIDS_GAMES.find((g) => g.id === gameId);
    if (!game) return null;

    const count = (state.completedGames[gameId] ?? 0) + 1;
    const crystalsEarned = score >= 70 ? 2 : 1;

    let recoveredCrystals = state.recoveredCrystals;
    const progress = computeWorldProgress(
      game.worldId,
      { ...state.completedGames, [gameId]: count },
      state.foundChests,
      state.completedSideQuests,
      recoveredCrystals,
    );

    if (progress.gamesWon >= getWorld(game.worldId).requiredGameWins && !recoveredCrystals.includes(getWorld(game.worldId).majorCrystal.id)) {
      recoveredCrystals = [...recoveredCrystals, getWorld(game.worldId).majorCrystal.id];
    }

    const partialState = {
      ...state,
      completedGames: { ...state.completedGames, [gameId]: count },
      crystals: state.crystals + crystalsEarned,
      recoveredCrystals,
      unlockedGames: state.unlockedGames.includes(gameId) ? state.unlockedGames : [...state.unlockedGames, gameId],
    };

    set(partialState);

    const { updates, event } = tryCompleteWorld(game.worldId, partialState);
    if (Object.keys(updates).length > 0) {
      set({ ...updates, pendingCompletion: event });
    }
    return event;
  },

  findChest: (chestId) => {
    const { foundChests } = get();
    if (foundChests.includes(chestId)) return false;
    const chest = getChest(chestId);
    const reward = chest?.crystalReward ?? 5;
    set({ foundChests: [...foundChests, chestId], crystals: get().crystals + reward });

    if (chest) {
      const { updates, event } = tryCompleteWorld(chest.worldId, get());
      if (Object.keys(updates).length > 0) set({ ...updates, pendingCompletion: event });
    }
    return true;
  },

  completeSideQuest: (questId) => {
    const { completedSideQuests } = get();
    if (completedSideQuests.includes(questId)) return false;
    const worldId = questId.split('-quest')[0] as WorldId;
    set({ completedSideQuests: [...completedSideQuests, questId] });
    const { updates, event } = tryCompleteWorld(worldId, get());
    if (Object.keys(updates).length > 0) set({ ...updates, pendingCompletion: event });
    return true;
  },

  recoverWorldCrystal: (worldId) => {
    const world = getWorld(worldId);
    const { recoveredCrystals } = get();
    if (recoveredCrystals.includes(world.majorCrystal.id)) return null;
    set({ recoveredCrystals: [...recoveredCrystals, world.majorCrystal.id], crystals: get().crystals + 5 });
    const { updates, event } = tryCompleteWorld(worldId, get());
    if (Object.keys(updates).length > 0) set({ ...updates, pendingCompletion: event });
    return event;
  },

  clearPendingCompletion: () => set({ pendingCompletion: null }),

  unlockColoringPage: (pageId) => {
    const { coloringPagesUnlocked } = get();
    if (coloringPagesUnlocked.includes(pageId)) return;
    set({ coloringPagesUnlocked: [...coloringPagesUnlocked, pageId] });
  },

  markCutsceneSeen: (worldId) => {
    const { seenCutscenes } = get();
    if (seenCutscenes.includes(worldId)) return;
    set({ seenCutscenes: [...seenCutscenes, worldId] });
  },
}));
