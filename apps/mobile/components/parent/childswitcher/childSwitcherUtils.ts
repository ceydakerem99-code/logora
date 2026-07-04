import * as SecureStore from 'expo-secure-store';
import { KIDS_WORLDS, type KidsWorld } from '../../../lib/kids/worlds';
import type { MascotType } from '@logora/shared/types/database';

const STATS_KEY = (id: string) => `reward_stats_${id}`;

export const MASCOT_EMOJI: Record<MascotType, string> = {
  lion: '🦁',
  panda: '🐼',
  fox: '🦊',
  owl: '🦉',
  rabbit: '🐰',
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (name.trim().charAt(0) || 'C').toUpperCase();
}

export function getWorldForChildLevel(level: number): KidsWorld {
  const storyWorlds = KIDS_WORLDS.filter((w) => !w.isRewardHub);
  const match = [...storyWorlds].reverse().find((w) => level >= w.unlockLevel);
  return match ?? storyWorlds[0];
}

export async function loadChildStreak(childId: string): Promise<number> {
  try {
    const raw = await SecureStore.getItemAsync(STATS_KEY(childId));
    if (!raw) return 0;
    const stats = JSON.parse(raw) as { currentStreak?: number };
    return stats.currentStreak ?? 0;
  } catch {
    return 0;
  }
}

export interface ChildSwitcherCardData {
  id: string;
  name: string;
  age: number;
  mascot: MascotType;
  level: number;
  world: KidsWorld;
  streak: number;
}
