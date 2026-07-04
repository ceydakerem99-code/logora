import { create } from 'zustand';
import type { Exercise } from '@logora/shared/types/database';
import {
  DEFAULT_ADULT_PROFILE,
  DEFAULT_ADULT_STATS,
  type AdultProfile,
  type AdultStats,
  type AdultDailyPlan,
  type AdultSessionRecord,
  type AdultAchievement,
  type AdultChallenge,
  type AssessmentResult,
  type AdultDisorder,
  type AdultGoal,
  type AdultThemeMode,
} from '../lib/adult/types';
import { generateDailyPlan } from '../lib/adult/planning';
import { evaluateAchievements, updateStatsAfterSession, ADULT_ACHIEVEMENTS } from '../lib/adult/achievements';
import { createChallenge, updateChallengeProgress } from '../lib/adult/challenges';
import { voiceRecordToSession } from '../lib/adult/analytics';
import { DEFAULT_EXERCISE_HISTORY, type ExerciseHistory } from '../lib/adult/content/types';
import { trimHistory } from '../lib/adult/practiceEngine';
import type { StoredSimulationSession } from '../lib/adult/simulation/types';
import { loadAdultJson, saveAdultJson } from '../lib/adult/persistence';
import { useExerciseStore } from './exerciseStore';

const PROFILE_KEY = 'adult_profile';
const STATS_KEY = 'adult_stats';
const SESSIONS_KEY = 'adult_sessions';
const ACHIEVEMENTS_KEY = 'adult_achievements';
const CHALLENGES_KEY = 'adult_challenges';
const PLAN_KEY = 'adult_daily_plan';
const COMPLETED_TODAY_KEY = 'adult_completed_today';
const EXERCISE_HISTORY_KEY = 'adult_exercise_history';
const SIMULATION_HISTORY_KEY = 'adult_simulation_history';

const MAX_SESSIONS = 50;
const MAX_SIMULATION_HISTORY = 30;

interface AdultState {
  profile: AdultProfile;
  stats: AdultStats;
  sessions: AdultSessionRecord[];
  achievements: AdultAchievement[];
  challenges: AdultChallenge[];
  dailyPlan: AdultDailyPlan | null;
  completedToday: string[];
  exerciseHistory: ExerciseHistory;
  simulationHistory: StoredSimulationSession[];
  isLoaded: boolean;

  load: () => Promise<void>;
  saveProfile: (profile: Partial<AdultProfile>) => Promise<void>;
  setDisorders: (disorders: AdultDisorder[]) => Promise<void>;
  setGoals: (goals: AdultGoal[]) => Promise<void>;
  setAssessment: (assessment: AssessmentResult) => Promise<void>;
  setTheme: (theme: AdultThemeMode) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  refreshDailyPlan: (exercises: Exercise[]) => Promise<AdultDailyPlan>;
  markPlanItemComplete: (itemId: string) => Promise<void>;
  recordSession: (session: Omit<AdultSessionRecord, 'id' | 'timestamp'>) => Promise<void>;
  syncFromVoiceRecords: () => Promise<void>;
  startChallenge: (type: '7_day' | '14_day' | '30_day' | 'custom', title?: string) => Promise<void>;
  completeLevel: (levelId: string, masteryScore: number, passed: boolean) => Promise<void>;
  recordExerciseAttempt: (exerciseId: string, passed: boolean) => Promise<void>;
  recordSimulationSession: (session: StoredSimulationSession) => Promise<void>;
  getThemeMode: () => AdultThemeMode;
}

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  return loadAdultJson(key, fallback);
}

async function saveJson(key: string, value: unknown): Promise<void> {
  await saveAdultJson(key, value);
}

function compactSession(session: AdultSessionRecord): AdultSessionRecord {
  return {
    ...session,
    transcript: session.transcript?.slice(0, 280) ?? '',
    phonemeAnalysis: session.phonemeAnalysis ?? {},
  };
}

export const useAdultStore = create<AdultState>((set, get) => ({
  profile: { ...DEFAULT_ADULT_PROFILE },
  stats: { ...DEFAULT_ADULT_STATS },
  sessions: [],
  achievements: ADULT_ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: null })),
  challenges: [],
  dailyPlan: null,
  completedToday: [],
  exerciseHistory: { ...DEFAULT_EXERCISE_HISTORY },
  simulationHistory: [],
  isLoaded: false,

  load: async () => {
    const profile = await loadJson(PROFILE_KEY, DEFAULT_ADULT_PROFILE);
    const statsRaw = await loadJson<AdultStats>(STATS_KEY, DEFAULT_ADULT_STATS);
    const stats = { ...DEFAULT_ADULT_STATS, ...statsRaw };
    const sessions = await loadJson<AdultSessionRecord[]>(SESSIONS_KEY, []);
    const achievements = await loadJson<AdultAchievement[]>(
      ACHIEVEMENTS_KEY,
      ADULT_ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: null })),
    );
    const challenges = await loadJson<AdultChallenge[]>(CHALLENGES_KEY, []);
    const dailyPlan = await loadJson<AdultDailyPlan | null>(PLAN_KEY, null);
    const completedToday = await loadJson<string[]>(COMPLETED_TODAY_KEY, []);
    const exerciseHistory = await loadJson<ExerciseHistory>(EXERCISE_HISTORY_KEY, DEFAULT_EXERCISE_HISTORY);
    const simulationHistory = await loadJson<StoredSimulationSession[]>(SIMULATION_HISTORY_KEY, []);

    const today = new Date().toISOString().slice(0, 10);
    const resetCompleted = dailyPlan?.date === today ? completedToday : [];

    set({
      profile,
      stats,
      sessions: Array.isArray(sessions) ? sessions : [],
      achievements: Array.isArray(achievements)
        ? achievements
        : ADULT_ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: null })),
      challenges: Array.isArray(challenges) ? challenges : [],
      dailyPlan: dailyPlan?.date === today ? dailyPlan : null,
      completedToday: dailyPlan?.date === today && Array.isArray(completedToday) ? completedToday : [],
      exerciseHistory: exerciseHistory ?? DEFAULT_EXERCISE_HISTORY,
      simulationHistory: Array.isArray(simulationHistory) ? simulationHistory : [],
      isLoaded: true,
    });
  },

  saveProfile: async (partial) => {
    const profile = { ...get().profile, ...partial };
    set({ profile });
    await saveJson(PROFILE_KEY, profile);
  },

  setDisorders: async (disorders) => {
    await get().saveProfile({ disorders });
  },

  setGoals: async (goals) => {
    await get().saveProfile({ goals });
  },

  setAssessment: async (assessment) => {
    await get().saveProfile({ assessment });
  },

  setTheme: async (theme) => {
    await get().saveProfile({ theme });
  },

  completeOnboarding: async () => {
    await get().saveProfile({ onboardedAt: new Date().toISOString() });
  },

  refreshDailyPlan: async (exercises) => {
    const plan = generateDailyPlan({
      profile: get().profile,
      exercises,
      recentSessions: get().sessions,
      completedItemIds: get().completedToday,
    });
    set({ dailyPlan: plan });
    await saveJson(PLAN_KEY, plan);
    return plan;
  },

  markPlanItemComplete: async (itemId) => {
    const completedToday = [...new Set([...get().completedToday, itemId])];
    set({ completedToday });
    await saveJson(COMPLETED_TODAY_KEY, completedToday);

    const plan = get().dailyPlan;
    if (plan) {
      const updated = {
        ...plan,
        items: plan.items.map((i) => (i.id === itemId ? { ...i, completed: true } : i)),
      };
      set({ dailyPlan: updated });
      await saveJson(PLAN_KEY, updated);
    }
  },

  recordSession: async (session) => {
    const record = compactSession({
      ...session,
      id: `session-${Date.now()}`,
      timestamp: new Date().toISOString(),
    });

    const sessions = [record, ...get().sessions.map(compactSession)].slice(0, MAX_SESSIONS);
    const stats = updateStatsAfterSession(get().stats, record.timestamp, record.durationSeconds);
    const challenges = get().challenges.map((c) =>
      updateChallengeProgress(c, sessions.map((s) => s.timestamp)),
    );
    const achievements = evaluateAchievements(
      stats,
      sessions,
      get().achievements,
      challenges.map((c) => ({ type: c.type, completed: c.completed })),
    );

    set({ sessions, stats, achievements, challenges });
    await saveJson(SESSIONS_KEY, sessions);
    await saveJson(STATS_KEY, stats);
    await saveJson(ACHIEVEMENTS_KEY, achievements);
    await saveJson(CHALLENGES_KEY, challenges);
  },

  syncFromVoiceRecords: async () => {
    const exerciseStore = useExerciseStore.getState();
    const voiceSessions = exerciseStore.voiceRecords.map((r) => voiceRecordToSession(r));
    const existingIds = new Set(get().sessions.map((s) => s.id));
    const newOnes = voiceSessions.filter((s) => !existingIds.has(s.id));

    if (newOnes.length > 0) {
      const sessions = [...newOnes.map(compactSession), ...get().sessions.map(compactSession)].slice(0, MAX_SESSIONS);
      set({ sessions });
      await saveJson(SESSIONS_KEY, sessions);
    }
  },

  startChallenge: async (type, title) => {
    const challenge = createChallenge(type, title);
    const challenges = [challenge, ...get().challenges.filter((c) => !c.active)];
    set({ challenges });
    await saveJson(CHALLENGES_KEY, challenges);
  },

  completeLevel: async (levelId, masteryScore, passed) => {
    const stats = { ...get().stats };
    if (passed) {
      stats.completedLevelIds = [...new Set([...(stats.completedLevelIds ?? []), levelId])];
      stats.failedLevelIds = (stats.failedLevelIds ?? []).filter((id) => id !== levelId);
    } else {
      stats.failedLevelIds = [...new Set([...(stats.failedLevelIds ?? []), levelId])];
    }
    stats.levelMastery = { ...(stats.levelMastery ?? {}), [levelId]: masteryScore };
    set({ stats });
    await saveJson(STATS_KEY, stats);
  },

  recordExerciseAttempt: async (exerciseId, passed) => {
    const exerciseHistory = trimHistory(get().exerciseHistory, exerciseId, passed);
    set({ exerciseHistory });
    await saveJson(EXERCISE_HISTORY_KEY, exerciseHistory);
  },

  recordSimulationSession: async (session) => {
    const simulationHistory = [session, ...get().simulationHistory].slice(0, MAX_SIMULATION_HISTORY);
    set({ simulationHistory });
    await saveJson(SIMULATION_HISTORY_KEY, simulationHistory);
  },

  getThemeMode: () => get().profile.theme,
}));
