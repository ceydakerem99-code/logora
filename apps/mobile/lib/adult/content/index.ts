export * from './types';
export * from './utils';
export * from './registry';
export * from './sessionBuilder';
export * from './articulation';
export { WORD_BANKS, getWordBankStats } from './wordPools';

import type { AdultGoal } from '../types';
import type { ExerciseHistory } from './types';
import { buildDailyMixedSession } from './sessionBuilder';

export function buildPracticeQueue(params: {
  goals: AdultGoal[];
  difficulty?: number;
  durationMinutes?: number;
  excludeIds?: Set<string>;
  sessions?: import('../types').AdultSessionRecord[];
  history?: ExerciseHistory;
}): import('./types').ContentExercise[] {
  const history: ExerciseHistory = params.history ?? {
    completedIds: Array.from(params.excludeIds ?? []),
    recentIds: [],
    failedIds: [],
    dailySeed: '',
  };
  return buildDailyMixedSession({
    goals: params.goals,
    sessions: params.sessions ?? [],
    history,
    durationMinutes: params.durationMinutes ?? 15,
  });
}
