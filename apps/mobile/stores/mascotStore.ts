import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';
import type { MascotType } from '@logora/shared/types/database';
import {
  getUnlockableMascots,
  getLevelRewards,
  type EquippedAccessories,
} from '../lib/kids/mascot';
import {
  getDefaultAppearance,
  mergeAppearance,
  type MascotAppearance,
} from '../lib/kids/mascot/appearance';

const LAST_VISIT_KEY = (childId: string) => `mascot_last_visit_${childId}`;
const EQUIPPED_KEY = (childId: string) => `mascot_equipped_${childId}`;
const APPEARANCE_KEY = (childId: string) => `mascot_appearance_${childId}`;

interface MascotState {
  inventory: MascotType[];
  equipped: EquippedAccessories;
  appearance: MascotAppearance;
  lastVisit: string | null;
  isReturnVisit: boolean;
  pendingLevelRewards: string[];

  loadForChild: (childId: string, childLevel: number, activeMascot: MascotType) => Promise<void>;
  recordVisit: (childId: string) => Promise<void>;
  fetchInventory: (childId: string, childLevel: number) => Promise<void>;
  equipAccessory: (childId: string, slot: keyof EquippedAccessories, accessoryId: string | undefined) => Promise<void>;
  setAppearance: (childId: string, mascot: MascotType, patch: Partial<MascotAppearance>) => Promise<void>;
  clearReturnFlag: () => void;
  checkLevelRewards: (childLevel: number) => string[];
}

export const useMascotStore = create<MascotState>((set, get) => ({
  inventory: ['panda'],
  equipped: {},
  appearance: getDefaultAppearance('lion'),
  lastVisit: null,
  isReturnVisit: false,
  pendingLevelRewards: [],

  loadForChild: async (childId, childLevel, activeMascot) => {
    const lastVisitRaw = await SecureStore.getItemAsync(LAST_VISIT_KEY(childId));
    const equippedRaw = await SecureStore.getItemAsync(EQUIPPED_KEY(childId));
    const appearanceRaw = await SecureStore.getItemAsync(APPEARANCE_KEY(childId));
    const isReturnVisit = !!lastVisitRaw;

    let equipped: EquippedAccessories = {};
    if (equippedRaw) {
      try {
        equipped = JSON.parse(equippedRaw);
      } catch {
        equipped = {};
      }
    }

    let appearance = getDefaultAppearance(activeMascot);
    if (appearanceRaw) {
      try {
        appearance = mergeAppearance(activeMascot, JSON.parse(appearanceRaw));
      } catch {
        appearance = getDefaultAppearance(activeMascot);
      }
    }

    await get().fetchInventory(childId, childLevel);

    const { inventory } = get();
    if (!inventory.includes(activeMascot)) {
      set({ inventory: [...new Set([...inventory, activeMascot])] });
    }

    set({
      lastVisit: lastVisitRaw,
      isReturnVisit,
      equipped,
      appearance,
      pendingLevelRewards: get().checkLevelRewards(childLevel),
    });
  },

  recordVisit: async (childId) => {
    const now = new Date().toISOString();
    await SecureStore.setItemAsync(LAST_VISIT_KEY(childId), now);
    set({ lastVisit: now, isReturnVisit: false });
  },

  fetchInventory: async (childId, childLevel) => {
    const unlockable = getUnlockableMascots(childLevel);

    const { data } = await supabase
      .from('mascot_inventory')
      .select('mascot')
      .eq('child_id', childId);

    const dbMascots = (data ?? []).map((r) => r.mascot as MascotType);
    const merged = [...new Set([...unlockable, ...dbMascots, 'panda' as MascotType])];
    set({ inventory: merged });
  },

  equipAccessory: async (childId, slot, accessoryId) => {
    const equipped = { ...get().equipped, [slot]: accessoryId };
    if (!accessoryId) delete equipped[slot];
    await SecureStore.setItemAsync(EQUIPPED_KEY(childId), JSON.stringify(equipped));
    set({ equipped });
  },

  setAppearance: async (childId, mascot, patch) => {
    const appearance = mergeAppearance(mascot, { ...get().appearance, ...patch });
    await SecureStore.setItemAsync(APPEARANCE_KEY(childId), JSON.stringify(appearance));
    set({ appearance });
  },

  clearReturnFlag: () => set({ isReturnVisit: false }),

  checkLevelRewards: (childLevel) => {
    const rewards = getLevelRewards(childLevel);
    return rewards.map((r) => r.label);
  },
}));
