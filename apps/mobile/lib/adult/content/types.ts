export type ContentCategory =
  | 'articulation'
  | 'fluency'
  | 'stuttering'
  | 'speed'
  | 'reading'
  | 'public_speaking'
  | 'confidence'
  | 'breathing'
  | 'rhythm'
  | 'phoneme';

export type ExerciseType =
  | 'letter'
  | 'syllable'
  | 'word'
  | 'sentence'
  | 'paragraph'
  | 'phrase'
  | 'dialogue'
  | 'story'
  | 'task';

export type DifficultyTier = 'easy' | 'medium' | 'hard' | 'expert';

export type WordCategory =
  | 'daily_life'
  | 'food'
  | 'emotions'
  | 'business'
  | 'travel'
  | 'health'
  | 'social'
  | 'education'
  | 'technology';

export interface ContentExercise {
  id: string;
  category: ContentCategory;
  type: ExerciseType;
  text: string;
  phonemeFocus?: string;
  wordCategory?: WordCategory;
  difficulty: 1 | 2 | 3 | 4;
  tier: DifficultyTier;
  estimatedSeconds: number;
  tags: string[];
}

/** @deprecated use ContentExercise */
export type PracticeItem = ContentExercise & { category: ContentCategory | 'phoneme' };

export interface ExerciseHistory {
  completedIds: string[];
  recentIds: string[];
  failedIds: string[];
  dailySeed: string;
}

export const DEFAULT_EXERCISE_HISTORY: ExerciseHistory = {
  completedIds: [],
  recentIds: [],
  failedIds: [],
  dailySeed: '',
};

export interface AdaptiveProfile {
  weakPhonemes: string[];
  weakCategories: ContentCategory[];
  preferredDifficulty: 1 | 2 | 3 | 4;
}

export interface SessionMixSlot {
  category: ContentCategory;
  count: number;
}

export const DEFAULT_DAILY_MIX: SessionMixSlot[] = [
  { category: 'articulation', count: 2 },
  { category: 'fluency', count: 2 },
  { category: 'breathing', count: 1 },
  { category: 'reading', count: 2 },
  { category: 'confidence', count: 1 },
  { category: 'public_speaking', count: 1 },
];

export function tierLabel(d: 1 | 2 | 3 | 4): DifficultyTier {
  return d === 1 ? 'easy' : d === 2 ? 'medium' : d === 3 ? 'hard' : 'expert';
}

export function categoryLabel(c: ContentCategory): string {
  const map: Record<ContentCategory, string> = {
    articulation: 'Artikülasyon',
    fluency: 'Akıcılık',
    stuttering: 'Kekeme',
    speed: 'Tempo',
    reading: 'Okuma',
    public_speaking: 'Konuşma',
    confidence: 'Özgüven',
    breathing: 'Nefes',
    rhythm: 'Ritim',
    phoneme: 'Fonem',
  };
  return map[c];
}
