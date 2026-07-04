import type { ContentExercise, DifficultyTier } from './types';

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Deterministic shuffle from date seed for daily variety */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    h = (Math.imul(1664525, h) + 1013904223) | 0;
    const j = Math.abs(h) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function stableId(parts: string[]): string {
  const raw = parts.join('|');
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) h = (Math.imul(31, h) + raw.charCodeAt(i)) | 0;
  return `ex-${Math.abs(h).toString(36)}`;
}

export function tierToDifficulty(tier: DifficultyTier): 1 | 2 | 3 | 4 {
  return tier === 'easy' ? 1 : tier === 'medium' ? 2 : tier === 'hard' ? 3 : 4;
}

export function difficultyToTier(d: number): DifficultyTier {
  if (d <= 1) return 'easy';
  if (d <= 2) return 'medium';
  if (d <= 3) return 'hard';
  return 'expert';
}

export function makeExercise(partial: Omit<ContentExercise, 'id' | 'tier'> & { tier?: DifficultyTier }): ContentExercise {
  const difficulty = partial.difficulty;
  const tier = partial.tier ?? difficultyToTier(difficulty);
  return {
    ...partial,
    tier,
    id: stableId([partial.category, partial.type, partial.text, String(partial.phonemeFocus ?? ''), String(partial.difficulty)]),
    tags: partial.tags ?? [],
  };
}

export function expandWithSuffixes(words: string[], target: number): string[] {
  const suffixes = ['', 'ler', 'de', 'den', 'le', 'li', 'siz', 'mek', 'mak', 'cı', 'ci'];
  const out = new Set(words);
  let i = 0;
  while (out.size < target && i < 2000) {
    const w = words[i % words.length];
    const s = suffixes[i % suffixes.length];
    if (s) out.add(`${w}${s}`.slice(0, 28));
    i += 1;
  }
  return Array.from(out).slice(0, target);
}

export function scoreExercisePriority(
  ex: ContentExercise,
  completed: Set<string>,
  recent: Set<string>,
  failed: Set<string>,
  weakPhonemes: Set<string>,
  weakCategories: Set<string>,
): number {
  let score = 100;
  if (completed.has(ex.id)) score -= 80;
  if (recent.has(ex.id)) score -= 40;
  if (failed.has(ex.id)) score += 25;
  if (ex.phonemeFocus && weakPhonemes.has(ex.phonemeFocus)) score += 35;
  if (weakCategories.has(ex.category)) score += 20;
  return score;
}

export function pickBestExercises(
  pool: ContentExercise[],
  count: number,
  opts: {
    completed: Set<string>;
    recent: Set<string>;
    failed: Set<string>;
    weakPhonemes: Set<string>;
    weakCategories: Set<string>;
    excludeIds?: Set<string>;
  },
): ContentExercise[] {
  const filtered = pool.filter((ex) => !opts.excludeIds?.has(ex.id));
  const ranked = filtered
    .map((ex) => ({
      ex,
      score: scoreExercisePriority(ex, opts.completed, opts.recent, opts.failed, opts.weakPhonemes, opts.weakCategories) + Math.random() * 15,
    }))
    .sort((a, b) => b.score - a.score);
  return ranked.slice(0, count).map((r) => r.ex);
}
