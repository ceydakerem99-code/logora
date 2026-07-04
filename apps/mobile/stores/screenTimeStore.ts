import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const USAGE_KEY = (childId: string, date: string) => `screen_time_${childId}_${date}`;
const SESSION_KEY = (childId: string) => `screen_session_${childId}`;

interface ActiveSession {
  childId: string;
  startedAt: number;
  limitMinutes: number;
}

interface ScreenTimeState {
  usedMinutesToday: Record<string, number>;
  activeSession: ActiveSession | null;
  sessionExpired: boolean;

  loadUsage: (childId: string) => Promise<number>;
  startSession: (childId: string, limitMinutes: number) => Promise<void>;
  tickSession: () => number;
  endSession: (childId: string) => Promise<number>;
  getRemainingMinutes: (childId: string, limitMinutes: number) => Promise<number>;
  isLimitReached: (childId: string, limitMinutes: number) => Promise<boolean>;
  clearExpired: () => void;
  resetTodayUsage: (childId: string) => Promise<void>;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeLimitMinutes(limitMinutes: number): number {
  if (!Number.isFinite(limitMinutes) || limitMinutes <= 0) return 30;
  return limitMinutes;
}

function elapsedMinutesSince(startedAt: number): number {
  return Math.max(0, (Date.now() - startedAt) / 60000);
}

/** Only count full minutes — avoids charging 1 min for a few seconds of usage. */
function billableMinutesSince(startedAt: number): number {
  return Math.floor((Date.now() - startedAt) / 60000);
}

async function getUsedMinutes(childId: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(USAGE_KEY(childId, todayKey()));
  return raw ? parseInt(raw, 10) : 0;
}

async function addUsedMinutes(childId: string, minutes: number) {
  if (minutes <= 0) return;
  const current = await getUsedMinutes(childId);
  await SecureStore.setItemAsync(USAGE_KEY(childId, todayKey()), String(current + minutes));
}

async function readPersistedSession(childId: string): Promise<ActiveSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY(childId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveSession;
    if (parsed.childId !== childId || !parsed.startedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const useScreenTimeStore = create<ScreenTimeState>((set, get) => ({
  usedMinutesToday: {},
  activeSession: null,
  sessionExpired: false,

  loadUsage: async (childId) => {
    const used = await getUsedMinutes(childId);
    set((s) => ({ usedMinutesToday: { ...s.usedMinutesToday, [childId]: used } }));
    return used;
  },

  startSession: async (childId, limitMinutes) => {
    const limit = normalizeLimitMinutes(limitMinutes);
    const used = await get().loadUsage(childId);

    if (used >= limit) {
      set({ activeSession: null, sessionExpired: true });
      await SecureStore.deleteItemAsync(SESSION_KEY(childId));
      return;
    }

    const persisted = await readPersistedSession(childId);
    const session: ActiveSession =
      persisted && persisted.limitMinutes === limit
        ? persisted
        : { childId, startedAt: Date.now(), limitMinutes: limit };

    set({ activeSession: session, sessionExpired: false });
    await SecureStore.setItemAsync(SESSION_KEY(childId), JSON.stringify(session));
    get().tickSession();
  },

  tickSession: () => {
    const session = get().activeSession;
    if (!session) return 0;

    const limit = normalizeLimitMinutes(session.limitMinutes);
    const used = get().usedMinutesToday[session.childId] ?? 0;
    const total = used + elapsedMinutesSince(session.startedAt);

    if (total >= limit && !get().sessionExpired) {
      set({ sessionExpired: true });
    }
    return Math.max(0, limit - total);
  },

  endSession: async (childId) => {
    const session = get().activeSession;
    const wasExpired = get().sessionExpired;

    if (session && session.childId === childId) {
      const added = billableMinutesSince(session.startedAt);
      if (added > 0) await addUsedMinutes(childId, added);
    }

    set({ activeSession: null, sessionExpired: wasExpired });
    await SecureStore.deleteItemAsync(SESSION_KEY(childId));
    return get().loadUsage(childId);
  },

  getRemainingMinutes: async (childId, limitMinutes) => {
    const limit = normalizeLimitMinutes(limitMinutes);
    const used = await get().loadUsage(childId);
    const session = get().activeSession;
    let extra = 0;
    if (session?.childId === childId) {
      extra = elapsedMinutesSince(session.startedAt);
    }
    return Math.max(0, limit - used - extra);
  },

  isLimitReached: async (childId, limitMinutes) => {
    const remaining = await get().getRemainingMinutes(childId, limitMinutes);
    return remaining <= 0;
  },

  clearExpired: () => set({ sessionExpired: false }),

  resetTodayUsage: async (childId) => {
    await SecureStore.deleteItemAsync(USAGE_KEY(childId, todayKey()));
    await SecureStore.deleteItemAsync(SESSION_KEY(childId));
    set((s) => ({
      usedMinutesToday: { ...s.usedMinutesToday, [childId]: 0 },
      activeSession: s.activeSession?.childId === childId ? null : s.activeSession,
      sessionExpired: false,
    }));
  },
}));
