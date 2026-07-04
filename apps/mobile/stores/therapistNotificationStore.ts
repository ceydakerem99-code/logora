import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export type TherapistNotificationKey =
  | 'new_patient_joined'
  | 'exercise_completed'
  | 'weekly_report_ready'
  | 'message_received'
  | 'session_reminder'
  | 'missed_practice'
  | 'achievement_unlocked';

export interface TherapistNotificationPrefs {
  pushEnabled: boolean;
  newPatientJoined: boolean;
  exerciseCompleted: boolean;
  weeklyReportReady: boolean;
  messageReceived: boolean;
  sessionReminder: boolean;
  missedPractice: boolean;
  achievementUnlocked: boolean;
}

const DEFAULT_PREFS: TherapistNotificationPrefs = {
  pushEnabled: true,
  newPatientJoined: true,
  exerciseCompleted: true,
  weeklyReportReady: true,
  messageReceived: true,
  sessionReminder: true,
  missedPractice: true,
  achievementUnlocked: false,
};

const storageKey = (userId: string) => `therapist_notif_prefs_${userId}`;

interface TherapistNotificationState {
  prefs: TherapistNotificationPrefs;
  load: (userId: string) => Promise<void>;
  save: (userId: string, prefs: TherapistNotificationPrefs) => Promise<void>;
  toggle: (userId: string, key: keyof TherapistNotificationPrefs) => Promise<void>;
}

export const useTherapistNotificationStore = create<TherapistNotificationState>((set, get) => ({
  prefs: DEFAULT_PREFS,

  load: async (userId) => {
    const raw = await SecureStore.getItemAsync(storageKey(userId));
    if (!raw) {
      set({ prefs: DEFAULT_PREFS });
      return;
    }
    try {
      set({ prefs: { ...DEFAULT_PREFS, ...JSON.parse(raw) } });
    } catch {
      set({ prefs: DEFAULT_PREFS });
    }
  },

  save: async (userId, prefs) => {
    set({ prefs });
    await SecureStore.setItemAsync(storageKey(userId), JSON.stringify(prefs));
  },

  toggle: async (userId, key) => {
    const next = { ...get().prefs, [key]: !get().prefs[key] };
    await get().save(userId, next);
  },
}));

export const NOTIFICATION_LABELS: Record<Exclude<keyof TherapistNotificationPrefs, 'pushEnabled'>, string> = {
  newPatientJoined: 'Yeni danışan katıldı',
  exerciseCompleted: 'Egzersiz tamamlandı',
  weeklyReportReady: 'Haftalık rapor hazır',
  messageReceived: 'Mesaj alındı',
  sessionReminder: 'Seans hatırlatması',
  missedPractice: 'Kaçırılan pratik',
  achievementUnlocked: 'Başarı açıldı',
};
