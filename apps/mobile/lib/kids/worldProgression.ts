import type { WorldId } from './worlds';
import { getWorld, getNextStoryWorld, STORY_WORLD_ORDER } from './worlds';
import type { GameId } from './games';
import { getGamesForWorld } from './games';

export interface WorldProgressSnapshot {
  gamesWon: number;
  chestsFound: number;
  sideQuestsDone: number;
  crystalRecovered: boolean;
  isComplete: boolean;
  completionPercent: number;
}

export function computeWorldProgress(
  worldId: WorldId,
  completedGames: Record<string, number>,
  foundChests: string[],
  completedSideQuests: string[],
  recoveredCrystals: string[],
): WorldProgressSnapshot {
  const world = getWorld(worldId);
  const worldGames = getGamesForWorld(worldId);
  const gamesWon = worldGames.filter((g) => (completedGames[g.id] ?? 0) > 0).length;
  const worldChests = foundChests.filter((c) => c.startsWith(worldId));
  const worldQuests = completedSideQuests.filter((q) => q.startsWith(worldId));
  const crystalRecovered = recoveredCrystals.includes(world.majorCrystal.id);

  const gameTarget = world.requiredGameWins;
  const gameProgress = gameTarget > 0 ? Math.min(gamesWon / gameTarget, 1) : 1;
  const chestProgress = worldChests.length > 0 ? 1 : 0;
  const questProgress = worldQuests.length > 0 ? 0.5 : 0;
  const crystalProgress = crystalRecovered ? 1 : 0;

  const isComplete =
    !world.isRewardHub &&
    gamesWon >= gameTarget &&
    crystalRecovered;

  const completionPercent = world.isRewardHub
    ? Math.round((gamesWon / Math.max(worldGames.length, 1)) * 100)
    : Math.round(((gameProgress * 0.5 + chestProgress * 0.15 + questProgress * 0.15 + crystalProgress * 0.2)) * 100);

  return {
    gamesWon,
    chestsFound: worldChests.length,
    sideQuestsDone: worldQuests.length,
    crystalRecovered,
    isComplete,
    completionPercent: Math.min(completionPercent, 100),
  };
}

export function canUnlockWorld(
  worldId: WorldId,
  childLevel: number,
  unlockedWorlds: WorldId[],
  completedWorlds: WorldId[],
): boolean {
  if (unlockedWorlds.includes(worldId)) return true;

  const world = getWorld(worldId);
  if (world.isRewardHub) return childLevel >= 1;

  if (childLevel < world.unlockLevel) return false;

  const orderIdx = STORY_WORLD_ORDER.indexOf(worldId);
  if (orderIdx <= 0) return true;

  const prevWorldId = STORY_WORLD_ORDER[orderIdx - 1];
  return completedWorlds.includes(prevWorldId);
}

export function getWorldUnlockHint(worldId: WorldId): string {
  const world = getWorld(worldId);
  const orderIdx = STORY_WORLD_ORDER.indexOf(worldId);
  if (world.isRewardHub) return 'Her zaman keşfedilebilir';
  if (orderIdx <= 0) return 'Maceraya başla!';
  const prev = getWorld(STORY_WORLD_ORDER[orderIdx - 1]);
  return `Önce ${prev.title} tamamlanmalı · Seviye ${world.unlockLevel}`;
}

export function getGamesForWorldProgress(worldId: WorldId): GameId[] {
  return getGamesForWorld(worldId).map((g) => g.id);
}

export { getNextStoryWorld, STORY_WORLD_ORDER };
