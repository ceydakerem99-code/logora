import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { ParentNotification, ParentNotificationPrefs } from '../lib/parent/types';

const KEY = (parentId: string) => `parent_notifications_${parentId}`;

interface ParentNotificationState {
  notifications: ParentNotification[];
  unreadCount: number;

  loadForParent: (parentId: string) => Promise<void>;
  push: (notification: Omit<ParentNotification, 'id' | 'createdAt' | 'read'>) => Promise<void>;
  markRead: (parentId: string, id: string) => Promise<void>;
  markAllRead: (parentId: string) => Promise<void>;
  getUnread: () => ParentNotification[];
}

export const useParentNotificationStore = create<ParentNotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  loadForParent: async (parentId) => {
    try {
      const raw = await SecureStore.getItemAsync(KEY(parentId));
      const notifications: ParentNotification[] = raw ? JSON.parse(raw) : [];
      set({ notifications, unreadCount: notifications.filter((n) => !n.read).length });
    } catch {
      set({ notifications: [], unreadCount: 0 });
    }
  },

  push: async (notification) => {
    const full: ParentNotification = {
      ...notification,
      id: `${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [full, ...get().notifications].slice(0, 50);
    set({ notifications: updated, unreadCount: updated.filter((n) => !n.read).length });
    const parentId = notification.childId;
    await SecureStore.setItemAsync(KEY(parentId), JSON.stringify(updated));
  },

  markRead: async (parentId, id) => {
    const updated = get().notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    set({ notifications: updated, unreadCount: updated.filter((n) => !n.read).length });
    await SecureStore.setItemAsync(KEY(parentId), JSON.stringify(updated));
  },

  markAllRead: async (parentId) => {
    const updated = get().notifications.map((n) => ({ ...n, read: true }));
    set({ notifications: updated, unreadCount: 0 });
    await SecureStore.setItemAsync(KEY(parentId), JSON.stringify(updated));
  },

  getUnread: () => get().notifications.filter((n) => !n.read),
}));

/** Helper to notify parent when prefs allow */
export async function notifyParentIfEnabled(
  parentId: string,
  childId: string,
  prefs: ParentNotificationPrefs,
  type: ParentNotification['type'],
  title: string,
  body: string,
) {
  const prefMap: Record<ParentNotification['type'], boolean> = {
    session: prefs.sessionCompleted,
    streak: prefs.streakMilestones,
    therapist: prefs.therapistUpdates,
    reward: prefs.rewardUnlocks,
    weekly: prefs.weeklySummaries,
  };
  if (!prefMap[type]) return;

  await useParentNotificationStore.getState().push({ childId, type, title, body });
}
