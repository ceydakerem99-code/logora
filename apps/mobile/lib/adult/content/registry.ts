import type { ContentCategory, ContentExercise } from './types';
import { seededShuffle, shuffle } from './utils';
import { buildArticulationExercises } from './articulation';
import { buildWordPoolExercises, getWordBankStats } from './wordPools';
import { buildSentencePoolExercises } from './sentencePools';
import { buildReadingPoolExercises } from './readingPools';
import { buildStutteringExercises, buildBreathingExercises, buildRhythmExercises } from './stutteringModules';
import { buildPublicSpeakingExercises, buildConfidenceExercises } from './speakingModules';
import { buildRealLifeExercises } from './realLifePools';

let cachedPool: ContentExercise[] | null = null;
const categoryIndex = new Map<ContentCategory, ContentExercise[]>();

function indexPool(pool: ContentExercise[]) {
  categoryIndex.clear();
  for (const ex of pool) {
    const list = categoryIndex.get(ex.category) ?? [];
    list.push(ex);
    categoryIndex.set(ex.category, list);
  }
}

export function getAllExercises(): ContentExercise[] {
  if (!cachedPool) {
    cachedPool = [
      ...buildArticulationExercises(),
      ...buildWordPoolExercises(),
      ...buildSentencePoolExercises(),
      ...buildReadingPoolExercises(),
      ...buildStutteringExercises(),
      ...buildBreathingExercises(),
      ...buildRhythmExercises(),
      ...buildPublicSpeakingExercises(),
      ...buildConfidenceExercises(),
      ...buildRealLifeExercises(),
    ];
    indexPool(cachedPool);
  }
  return cachedPool;
}

export function getExercisesByCategory(category: ContentCategory): ContentExercise[] {
  getAllExercises();
  return categoryIndex.get(category) ?? [];
}

export function getPoolStats() {
  const all = getAllExercises();
  const byCategory = Object.fromEntries(
    (['articulation', 'fluency', 'stuttering', 'speed', 'reading', 'public_speaking', 'confidence', 'breathing', 'rhythm', 'phoneme'] as ContentCategory[]).map((c) => [
      c,
      getExercisesByCategory(c).length,
    ]),
  );
  const wordStats = getWordBankStats();
  return {
    totalExercises: all.length,
    categories: Object.keys(byCategory).length,
    byCategory,
    wordPoolSize: Object.values(wordStats).reduce((a, b) => a + b, 0),
    sentencePoolSize: getExercisesByCategory('fluency').filter((e) => e.type === 'sentence').length,
    paragraphPoolSize: getExercisesByCategory('reading').length,
    wordCategories: wordStats,
  };
}

export function getExercisesForLevel(params: {
  category: ContentCategory;
  difficulty: 1 | 2 | 3 | 4;
  count: number;
  excludeIds?: Set<string>;
  seed?: string;
}): ContentExercise[] {
  const pool = getExercisesByCategory(params.category).filter(
    (ex) => ex.difficulty <= params.difficulty && !params.excludeIds?.has(ex.id),
  );
  const sorted = params.seed
    ? seededShuffle(pool, params.seed)
    : shuffle(pool);
  return sorted.slice(0, params.count);
}
