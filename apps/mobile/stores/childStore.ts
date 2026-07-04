import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../lib/supabase';
import { LEVEL_XP_THRESHOLDS } from '@logora/shared/constants';
import type { ChildProfile, MascotType, Achievement, UserAchievement, DailyTask, UserDailyTask } from '@logora/shared/types/database';

const ACTIVE_CHILD_KEY = (parentId: string) => `active_child_${parentId}`;

interface ChildState {
  children: ChildProfile[];
  activeChild: ChildProfile | null;
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  dailyTasks: DailyTask[];
  userDailyTasks: UserDailyTask[];
  isLoading: boolean;

  fetchChildren: (parentId: string) => Promise<void>;
  setActiveChild: (child: ChildProfile, parentId?: string) => Promise<void>;
  createChild: (child: Omit<ChildProfile, 'id' | 'coins' | 'level' | 'xp' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateChild: (childId: string, updates: Partial<ChildProfile>) => Promise<void>;
  addCoins: (childId: string, amount: number) => Promise<void>;
  addXP: (childId: string, amount: number) => Promise<void>;
  changeMascot: (childId: string, mascot: MascotType) => Promise<void>;
  fetchAchievements: () => Promise<void>;
  fetchUserAchievements: (childId: string) => Promise<void>;
  fetchDailyTasks: () => Promise<void>;
  fetchUserDailyTasks: (childId: string) => Promise<void>;
  completeDailyTask: (taskId: string, childId: string) => Promise<void>;
}

export const useChildStore = create<ChildState>((set, get) => ({
  children: [],
  activeChild: null,
  achievements: [],
  userAchievements: [],
  dailyTasks: [],
  userDailyTasks: [],
  isLoading: false,

  fetchChildren: async (parentId) => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('child_profiles')
      .select('*')
      .eq('parent_id', parentId)
      .order('created_at');

    if (!error && data) {
      const children = data as ChildProfile[];
      let activeChild = get().activeChild;

      const savedId = await SecureStore.getItemAsync(ACTIVE_CHILD_KEY(parentId));
      if (savedId) {
        activeChild = children.find((c) => c.id === savedId) ?? children[0] ?? null;
      } else if (children.length > 0) {
        activeChild = children[0];
      }

      set({ children, activeChild });
      if (activeChild) {
        await SecureStore.setItemAsync(ACTIVE_CHILD_KEY(parentId), activeChild.id);
      }
    }
    set({ isLoading: false });
  },

  setActiveChild: async (child, parentId) => {
    set({ activeChild: child });
    const pid = parentId ?? child.parent_id;
    await SecureStore.setItemAsync(ACTIVE_CHILD_KEY(pid), child.id);
  },

  createChild: async (child) => {
    const { data, error } = await supabase
      .from('child_profiles')
      .insert(child)
      .select()
      .single();

    if (error) throw error;

    const { children } = get();
    const newChild = data as ChildProfile;
    set({ children: [...children, newChild], activeChild: newChild });
    await SecureStore.setItemAsync(ACTIVE_CHILD_KEY(child.parent_id), newChild.id);

    await supabase.from('mascot_inventory').insert({
      child_id: newChild.id,
      mascot: newChild.mascot,
      is_active: true,
    });
  },

  updateChild: async (childId, updates) => {
    const { error } = await supabase
      .from('child_profiles')
      .update(updates)
      .eq('id', childId);

    if (error) throw error;

    const { children, activeChild } = get();
    set({
      children: children.map(c => c.id === childId ? { ...c, ...updates } : c),
      activeChild: activeChild?.id === childId ? { ...activeChild, ...updates } : activeChild,
    });
  },

  addCoins: async (childId, amount) => {
    const child = get().children.find(c => c.id === childId);
    if (!child) return;
    await get().updateChild(childId, { coins: child.coins + amount });
  },

  addXP: async (childId, amount) => {
    const child = get().children.find(c => c.id === childId);
    if (!child) return;

    const newXP = child.xp + amount;
    let newLevel = child.level;

    while (newLevel < LEVEL_XP_THRESHOLDS.length && newXP >= LEVEL_XP_THRESHOLDS[newLevel]) {
      newLevel++;
    }

    await get().updateChild(childId, { xp: newXP, level: newLevel });
  },

  changeMascot: async (childId, mascot) => {
    await get().updateChild(childId, { mascot });

    await supabase
      .from('mascot_inventory')
      .update({ is_active: false })
      .eq('child_id', childId);

    await supabase
      .from('mascot_inventory')
      .upsert({ child_id: childId, mascot, is_active: true });
  },

  fetchAchievements: async () => {
    const { data } = await supabase
      .from('achievements')
      .select('*')
      .eq('is_active', true);

    if (data) set({ achievements: data as Achievement[] });
  },

  fetchUserAchievements: async (childId) => {
    const { data } = await supabase
      .from('user_achievements')
      .select('*')
      .eq('child_id', childId);

    if (data) set({ userAchievements: data as UserAchievement[] });
  },

  fetchDailyTasks: async () => {
    const { data } = await supabase
      .from('daily_tasks')
      .select('*')
      .eq('is_active', true);

    if (data) set({ dailyTasks: data as DailyTask[] });
  },

  fetchUserDailyTasks: async (childId) => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('user_daily_tasks')
      .select('*')
      .eq('child_id', childId)
      .eq('date', today);

    if (data) set({ userDailyTasks: data as UserDailyTask[] });
  },

  completeDailyTask: async (taskId, childId) => {
    const today = new Date().toISOString().split('T')[0];
    const task = get().dailyTasks.find(t => t.id === taskId);
    if (!task) return;

    await supabase.from('user_daily_tasks').upsert({
      child_id: childId,
      task_id: taskId,
      completed: true,
      date: today,
      completed_at: new Date().toISOString(),
    } as any);

    await get().addCoins(childId, task.coin_reward);
    await get().addXP(childId, task.xp_reward);
    await get().fetchUserDailyTasks(childId);
  },
}));
