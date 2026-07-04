import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { AgeGroup } from '../lib/kids/ageConfig';
import type { GameId } from '../lib/kids/games';
import {
  DEFAULT_THERAPY_PROFILE,
  type TherapyDisorder,
  type TherapyProfile,
  type TherapyReport,
  type TherapySessionPlan,
  type TherapySessionRecord,
  type SessionRoundRecord,
  buildTherapySession,
  decideAdvancement,
  computeNextLevel,
  applyAdaptiveAfterSession,
  buildTherapyReport,
  mergePhonemeStats,
  getMaxTherapyLevel,
  getStageIndexForLevel,
} from '../lib/kids/therapy';

const KEY = (childId: string) => `therapy_progress_${childId}`;
const MAX_SESSIONS = 50;
const MAX_RECENT_TASKS = 20;

interface TherapyProgressState {
  profile: TherapyProfile;
  activeChildId: string | null;
  lastSessionPlan: TherapySessionPlan | null;

  loadForChild: (childId: string) => Promise<void>;
  setDisorder: (childId: string, disorder: TherapyDisorder) => Promise<void>;
  getSessionPlan: (ageGroup: AgeGroup, gameId: GameId) => TherapySessionPlan;
  recordRound: (round: SessionRoundRecord) => void;
  completeSession: (
    childId: string,
    ageGroup: AgeGroup,
    gameId: GameId,
    durationSeconds: number,
  ) => Promise<{ advancement: ReturnType<typeof decideAdvancement>; report: TherapyReport }>;
  getReport: (ageGroup: AgeGroup) => TherapyReport;
  getProfile: () => TherapyProfile;
}

let pendingRounds: SessionRoundRecord[] = [];

export const useTherapyProgressStore = create<TherapyProgressState>((set, get) => ({
  profile: { ...DEFAULT_THERAPY_PROFILE },
  activeChildId: null,
  lastSessionPlan: null,

  loadForChild: async (childId) => {
    const raw = await SecureStore.getItemAsync(KEY(childId));
    let profile: TherapyProfile = { ...DEFAULT_THERAPY_PROFILE };
    if (raw) {
      try {
        profile = { ...DEFAULT_THERAPY_PROFILE, ...JSON.parse(raw) };
      } catch {
        profile = { ...DEFAULT_THERAPY_PROFILE };
      }
    }
    pendingRounds = [];
    set({ profile, activeChildId: childId, lastSessionPlan: null });
  },

  setDisorder: async (childId, disorder) => {
    const profile = {
      ...get().profile,
      disorder,
      currentLevel: 1,
      currentStageIndex: 0,
      consecutiveHighScores: 0,
      consecutiveLowScores: 0,
    };
    set({ profile });
    await SecureStore.setItemAsync(KEY(childId), JSON.stringify(profile));
  },

  getSessionPlan: (ageGroup, gameId) => {
    const plan = buildTherapySession(get().profile, ageGroup, gameId);
    pendingRounds = [];
    set({ lastSessionPlan: plan });
    return plan;
  },

  recordRound: (round) => {
    pendingRounds = [...pendingRounds, round];
  },

  completeSession: async (childId, ageGroup, gameId, durationSeconds) => {
    const profile = { ...get().profile };
    const plan = get().lastSessionPlan;

    const rounds = [...pendingRounds];
    pendingRounds = [];

    const avgScore = rounds.length > 0
      ? Math.round(rounds.reduce((a, r) => a + r.score, 0) / rounds.length)
      : 0;
    const avgPronunciation = rounds.length > 0
      ? Math.round(rounds.reduce((a, r) => a + r.pronunciationScore, 0) / rounds.length)
      : 0;
    const avgFluency = rounds.length > 0
      ? Math.round(rounds.reduce((a, r) => a + r.fluencyScore, 0) / rounds.length)
      : 0;
    const avgRetries = rounds.length > 0
      ? Math.round((rounds.reduce((a, r) => a + r.retryCount, 0) / rounds.length) * 10) / 10
      : 0;

    const advancement = decideAdvancement(avgScore);
    const maxLevel = getMaxTherapyLevel(ageGroup);
    const nextLevel = computeNextLevel(profile.currentLevel, advancement, maxLevel);

    const session: TherapySessionRecord = {
      id: `${Date.now()}`,
      gameId,
      disorder: profile.disorder,
      pathwayStage: plan?.pathwayStage ?? 'letter',
      therapyLevel: profile.currentLevel,
      ageGroup,
      rounds,
      avgScore,
      avgPronunciation,
      avgFluency,
      avgRetries,
      advancement,
      durationSeconds,
      visualSupportLevel: plan?.visualSupport ?? 'moderate',
      timestamp: new Date().toISOString(),
    };

    let phonemeStats = { ...profile.phonemeStats };
    for (const round of rounds) {
      phonemeStats = mergePhonemeStats(phonemeStats, round.phonemeAnalysis);
    }

    const adaptive = applyAdaptiveAfterSession(profile, avgScore);
    const taskIds = rounds.map((r) => r.taskId);
    const recentTaskIds = [...profile.recentTaskIds, ...taskIds].slice(-MAX_RECENT_TASKS);

    const updated: TherapyProfile = {
      ...profile,
      ...adaptive,
      currentLevel: nextLevel,
      currentStageIndex: getStageIndexForLevel(profile.disorder, nextLevel),
      recentTaskIds,
      phonemeStats,
      sessions: [...profile.sessions, session].slice(-MAX_SESSIONS),
    };

    set({ profile: updated, lastSessionPlan: null });
    await SecureStore.setItemAsync(KEY(childId), JSON.stringify(updated));

    return { advancement, report: buildTherapyReport(updated, ageGroup) };
  },

  getReport: (ageGroup) => buildTherapyReport(get().profile, ageGroup),

  getProfile: () => get().profile,
}));
