import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { VoiceHistoryEntry } from '../lib/parent/types';

const KEY = (childId: string) => `voice_history_${childId}`;
const MAX_ENTRIES = 100;

interface VoiceHistoryState {
  entriesByChild: Record<string, VoiceHistoryEntry[]>;

  loadForChild: (childId: string) => Promise<VoiceHistoryEntry[]>;
  addEntry: (entry: Omit<VoiceHistoryEntry, 'id' | 'timestamp'>) => Promise<void>;
  getEntries: (childId: string) => VoiceHistoryEntry[];
  getLatest: (childId: string, count?: number) => VoiceHistoryEntry[];
}

export const useVoiceHistoryStore = create<VoiceHistoryState>((set, get) => ({
  entriesByChild: {},

  loadForChild: async (childId) => {
    try {
      const raw = await SecureStore.getItemAsync(KEY(childId));
      const entries: VoiceHistoryEntry[] = raw ? JSON.parse(raw) : [];
      set((s) => ({ entriesByChild: { ...s.entriesByChild, [childId]: entries } }));
      return entries;
    } catch {
      return [];
    }
  },

  addEntry: async (entry) => {
    const full: VoiceHistoryEntry = {
      ...entry,
      id: `${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    const existing = get().entriesByChild[entry.childId] ?? [];
    const updated = [full, ...existing].slice(0, MAX_ENTRIES);
    set((s) => ({ entriesByChild: { ...s.entriesByChild, [entry.childId]: updated } }));
    await SecureStore.setItemAsync(KEY(entry.childId), JSON.stringify(updated));
  },

  getEntries: (childId) => get().entriesByChild[childId] ?? [],
  getLatest: (childId, count = 10) => get().getEntries(childId).slice(0, count),
}));
