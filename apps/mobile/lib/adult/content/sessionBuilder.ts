import type { AdultGoal, AdultSessionRecord } from '../types';
import type {
  AdaptiveProfile,
  ContentCategory,
  ContentExercise,
  ExerciseHistory,
  SessionMixSlot,
} from './types';
import { DEFAULT_DAILY_MIX as DAILY_MIX } from './types';
import { getExercisesByCategory } from './registry';
import { pickBestExercises, seededShuffle } from './utils';

const GOAL_CATEGORIES: Record<AdultGoal, ContentCategory[]> = {
  pronunciation: ['articulation', 'phoneme', 'reading'],
  fluency: ['fluency', 'stuttering', 'rhythm'],
  speed: ['speed', 'fluency', 'rhythm'],
  confidence: ['confidence', 'public_speaking'],
  reading: ['reading', 'fluency'],
  public_speaking: ['public_speaking', 'confidence', 'reading'],
};

export function deriveAdaptiveProfile(
  sessions: AdultSessionRecord[],
  goals: AdultGoal[],
): AdaptiveProfile {
  const recent = sessions.slice(0, 12);
  const phonemeScores = new Map<string, { total: number; count: number }>();
  let fluencySum = 0;
  let speedSum = 0;
  let count = 0;

  for (const s of recent) {
    fluencySum += s.fluencyScore;
    speedSum += s.speedScore;
    count += 1;
    for (const [p, score] of Object.entries(s.phonemeAnalysis ?? {})) {
      const prev = phonemeScores.get(p) ?? { total: 0, count: 0 };
      phonemeScores.set(p, { total: prev.total + score, count: prev.count + 1 });
    }
  }

  const weakPhonemes = Array.from(phonemeScores.entries())
    .map(([phoneme, { total, count: c }]) => ({ phoneme, avg: total / c }))
    .filter((p) => p.avg < 70)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 4)
    .map((p) => p.phoneme);

  const weakCategories: ContentCategory[] = [];
  if (count > 0) {
    if (fluencySum / count < 70) weakCategories.push('fluency', 'stuttering');
    if (speedSum / count < 70) weakCategories.push('speed', 'rhythm');
  }
  if (weakPhonemes.length) weakCategories.push('articulation', 'phoneme');
  for (const g of goals) {
    GOAL_CATEGORIES[g]?.forEach((c) => { if (!weakCategories.includes(c)) weakCategories.push(c); });
  }

  const avgScore = count ? recent.reduce((a, s) => a + s.overallScore, 0) / count : 50;
  const preferredDifficulty = (avgScore >= 85 ? 4 : avgScore >= 70 ? 3 : avgScore >= 55 ? 2 : 1) as 1 | 2 | 3 | 4;

  return { weakPhonemes, weakCategories, preferredDifficulty };
}

function todaySeed(): string {
  return new Date().toISOString().slice(0, 10);
}

export function buildDailyMixedSession(params: {
  goals: AdultGoal[];
  sessions: AdultSessionRecord[];
  history: ExerciseHistory;
  durationMinutes?: number;
  mix?: SessionMixSlot[];
}): ContentExercise[] {
  const durationSec = (params.durationMinutes ?? 15) * 60;
  const adaptive = deriveAdaptiveProfile(params.sessions, params.goals);
  const seed = params.history.dailySeed || todaySeed();
  const mix = params.mix ?? DAILY_MIX;

  const completed = new Set(params.history.completedIds);
  const recent = new Set(params.history.recentIds.slice(0, 300));
  const failed = new Set(params.history.failedIds);
  const weakPhonemes = new Set(adaptive.weakPhonemes);
  const weakCategories = new Set(adaptive.weakCategories);

  const queue: ContentExercise[] = [];
  const usedIds = new Set<string>();

  for (const slot of mix) {
    let pool = getExercisesByCategory(slot.category).filter(
      (ex) => ex.difficulty <= adaptive.preferredDifficulty + 1,
    );

    if (slot.category === 'articulation' && weakPhonemes.size) {
      const focused = pool.filter((ex) => ex.phonemeFocus && weakPhonemes.has(ex.phonemeFocus));
      if (focused.length >= slot.count) pool = focused;
    }

    const picked = pickBestExercises(pool, slot.count * 3, {
      completed,
      recent,
      failed,
      weakPhonemes,
      weakCategories,
      excludeIds: usedIds,
    });

    const shuffled = seededShuffle(picked, `${seed}-${slot.category}`);
    for (const ex of shuffled.slice(0, slot.count)) {
      if (!usedIds.has(ex.id)) {
        queue.push(ex);
        usedIds.add(ex.id);
      }
    }
  }

  let shuffledQueue = seededShuffle(queue, seed);
  let totalSec = shuffledQueue.reduce((a, e) => a + e.estimatedSeconds, 0);

  if (totalSec < durationSec * 0.85) {
    const fillerCategories: ContentCategory[] = ['fluency', 'articulation', 'reading', 'confidence'];
    for (const cat of fillerCategories) {
      if (totalSec >= durationSec) break;
      const extra = pickBestExercises(
        getExercisesByCategory(cat).filter((ex) => ex.difficulty <= adaptive.preferredDifficulty),
        5,
        { completed, recent, failed, weakPhonemes, weakCategories, excludeIds: usedIds },
      );
      for (const ex of extra) {
        if (totalSec >= durationSec) break;
        if (!usedIds.has(ex.id)) {
          shuffledQueue.push(ex);
          usedIds.add(ex.id);
          totalSec += ex.estimatedSeconds;
        }
      }
    }
  }

  shuffledQueue = seededShuffle(shuffledQueue, `${seed}-final`);
  const all = getExercisesByCategory('fluency').concat(getExercisesByCategory('articulation'));
  return shuffledQueue.length > 0 ? shuffledQueue : seededShuffle(all.slice(0, 50), seed);
}

export function buildAdaptiveQueue(params: {
  goals: AdultGoal[];
  sessions: AdultSessionRecord[];
  history: ExerciseHistory;
  durationMinutes?: number;
  categories?: ContentCategory[];
}): ContentExercise[] {
  return buildDailyMixedSession(params);
}

export function trimHistory(history: ExerciseHistory, exerciseId: string, passed: boolean): ExerciseHistory {
  const completedIds = passed
    ? [...new Set([exerciseId, ...history.completedIds])].slice(0, 5000)
    : history.completedIds;
  const failedIds = passed
    ? history.failedIds.filter((id) => id !== exerciseId)
    : [...new Set([exerciseId, ...history.failedIds])].slice(0, 500);
  const recentIds = [exerciseId, ...history.recentIds.filter((id) => id !== exerciseId)].slice(0, 400);
  return { ...history, completedIds, failedIds, recentIds, dailySeed: todaySeed() };
}
