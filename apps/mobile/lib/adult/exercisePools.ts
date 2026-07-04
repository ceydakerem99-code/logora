/** @deprecated import from './content' or './practiceEngine' */
export {
  buildPracticeQueue,
  getPoolStats,
  getAllExercises,
  getExercisesByCategory,
  deriveAdaptiveProfile,
  buildDailyMixedSession,
  getWordBankStats,
  categoryLabel,
  tierLabel,
  DEFAULT_DAILY_MIX,
} from './content';
export type { ContentExercise as PracticeItem, ContentCategory, ContentExercise, ExerciseHistory, AdaptiveProfile } from './content/types';
