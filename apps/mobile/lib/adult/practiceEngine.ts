import { buildDailyMixedSession, trimHistory, deriveAdaptiveProfile } from './content/sessionBuilder';
import { getPoolStats } from './content/registry';
import type { ContentExercise, ExerciseHistory } from './content/types';
import { DEFAULT_EXERCISE_HISTORY } from './content/types';
import type { AdultGoal, AdultSessionRecord } from './types';

export interface PracticeSessionState {
  queue: ContentExercise[];
  currentIndex: number;
  completedIds: string[];
  failedIds: string[];
  startedAt: string;
  durationMinutes: number;
  difficulty: number;
  adaptiveProfile: ReturnType<typeof deriveAdaptiveProfile>;
}

export function createPracticeSession(params: {
  goals: AdultGoal[];
  recentSessions: AdultSessionRecord[];
  durationMinutes?: number;
  exerciseHistory?: ExerciseHistory;
}): PracticeSessionState {
  const history = params.exerciseHistory ?? DEFAULT_EXERCISE_HISTORY;
  const adaptiveProfile = deriveAdaptiveProfile(params.recentSessions, params.goals);

  const queue = buildDailyMixedSession({
    goals: params.goals,
    sessions: params.recentSessions,
    history,
    durationMinutes: params.durationMinutes ?? 15,
  });

  return {
    queue,
    currentIndex: 0,
    completedIds: [],
    failedIds: [],
    startedAt: new Date().toISOString(),
    durationMinutes: params.durationMinutes ?? 15,
    difficulty: adaptiveProfile.preferredDifficulty,
    adaptiveProfile,
  };
}

export function advancePracticeSession(state: PracticeSessionState, passed: boolean): PracticeSessionState {
  const current = state.queue[state.currentIndex];
  if (!current) return state;

  const completedIds = passed ? [...state.completedIds, current.id] : state.completedIds;
  const failedIds = passed ? state.failedIds : [...state.failedIds, current.id];

  let nextIndex = state.currentIndex + 1;
  if (!passed) {
    const retry: ContentExercise = {
      ...current,
      id: `${current.id}-retry-${Date.now()}`,
      tags: [...current.tags, 'retry'],
    };
    const queue = [...state.queue];
    queue.splice(nextIndex, 0, retry);
    return { ...state, queue, completedIds, failedIds, currentIndex: nextIndex };
  }

  return { ...state, completedIds, failedIds, currentIndex: nextIndex };
}

export function getSessionProgress(state: PracticeSessionState) {
  const elapsed = (Date.now() - new Date(state.startedAt).getTime()) / 1000;
  const totalSec = state.durationMinutes * 60;
  const stats = getPoolStats();
  return {
    elapsedSeconds: Math.round(elapsed),
    remainingSeconds: Math.max(0, Math.round(totalSec - elapsed)),
    completed: state.completedIds.length,
    total: state.queue.length,
    poolStats: stats,
    isComplete: elapsed >= totalSec || state.currentIndex >= state.queue.length,
    weakPhonemes: state.adaptiveProfile.weakPhonemes,
  };
}

export function getCurrentExercise(state: PracticeSessionState): ContentExercise | null {
  return state.queue[state.currentIndex] ?? null;
}

export { trimHistory, deriveAdaptiveProfile, getPoolStats };
