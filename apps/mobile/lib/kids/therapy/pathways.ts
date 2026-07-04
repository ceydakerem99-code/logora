import type { TherapyDisorder } from './types';

export interface PathwayStage {
  id: string;
  label: string;
  labelTr: string;
  complexityBase: number;
  recommendedGames: string[];
}

export interface DisorderPathway {
  disorder: TherapyDisorder;
  labelTr: string;
  emoji: string;
  stages: PathwayStage[];
}

export const DISORDER_PATHWAYS: Record<TherapyDisorder, DisorderPathway> = {
  articulation: {
    disorder: 'articulation',
    labelTr: 'Artikülasyon',
    emoji: '🔤',
    stages: [
      { id: 'letter', label: 'Letter', labelTr: 'Harf', complexityBase: 1, recommendedGames: ['lost-letter', 'crystal-match'] },
      { id: 'syllable', label: 'Syllable', labelTr: 'Hece', complexityBase: 3, recommendedGames: ['crystal-match', 'bubble-catch'] },
      { id: 'word', label: 'Word', labelTr: 'Kelime', complexityBase: 5, recommendedGames: ['bubble-catch', 'paint-words'] },
      { id: 'sentence', label: 'Sentence', labelTr: 'Cümle', complexityBase: 7, recommendedGames: ['word-bridge', 'rhythm-run'] },
      { id: 'story', label: 'Story', labelTr: 'Hikaye', complexityBase: 9, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
  stuttering: {
    disorder: 'stuttering',
    labelTr: 'Kekemelik',
    emoji: '💨',
    stages: [
      { id: 'breath', label: 'Breath', labelTr: 'Nefes', complexityBase: 1, recommendedGames: ['rocket-voice'] },
      { id: 'pacing', label: 'Pacing', labelTr: 'Tempo', complexityBase: 4, recommendedGames: ['rocket-voice', 'rhythm-run'] },
      { id: 'rhythm', label: 'Rhythm', labelTr: 'Ritim', complexityBase: 7, recommendedGames: ['rhythm-run', 'bubble-catch'] },
      { id: 'phrase', label: 'Phrase', labelTr: 'İfade', complexityBase: 10, recommendedGames: ['word-bridge', 'story-keeper'] },
      { id: 'conversation', label: 'Conversation', labelTr: 'Konuşma', complexityBase: 13, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
  apraxia: {
    disorder: 'apraxia',
    labelTr: 'Apraksi',
    emoji: '🔄',
    stages: [
      { id: 'imitation', label: 'Imitation', labelTr: 'Taklit', complexityBase: 1, recommendedGames: ['lost-letter', 'crystal-match'] },
      { id: 'repetition', label: 'Repetition', labelTr: 'Tekrar', complexityBase: 4, recommendedGames: ['bubble-catch', 'paint-words'] },
      { id: 'sequence', label: 'Sequence', labelTr: 'Sıra', complexityBase: 7, recommendedGames: ['word-bridge', 'rhythm-run'] },
      { id: 'combination', label: 'Combination', labelTr: 'Birleştirme', complexityBase: 10, recommendedGames: ['word-bridge', 'story-keeper'] },
      { id: 'sentence', label: 'Sentence', labelTr: 'Cümle', complexityBase: 13, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
  aphasia: {
    disorder: 'aphasia',
    labelTr: 'Afazi',
    emoji: '🧩',
    stages: [
      { id: 'naming', label: 'Naming', labelTr: 'Adlandırma', complexityBase: 1, recommendedGames: ['bubble-catch', 'paint-words'] },
      { id: 'matching', label: 'Matching', labelTr: 'Eşleştirme', complexityBase: 4, recommendedGames: ['crystal-match', 'hidden-chest'] },
      { id: 'word_finding', label: 'Word Finding', labelTr: 'Kelime Bulma', complexityBase: 7, recommendedGames: ['story-keeper', 'word-bridge'] },
      { id: 'sentence_completion', label: 'Sentence Completion', labelTr: 'Cümle Tamamlama', complexityBase: 10, recommendedGames: ['word-bridge', 'story-keeper'] },
      { id: 'storytelling', label: 'Storytelling', labelTr: 'Hikaye Anlatımı', complexityBase: 13, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
  phonological: {
    disorder: 'phonological',
    labelTr: 'Fonolojik',
    emoji: '🔊',
    stages: [
      { id: 'sound_awareness', label: 'Sound Awareness', labelTr: 'Ses Farkındalığı', complexityBase: 1, recommendedGames: ['lost-letter', 'crystal-match'] },
      { id: 'sound_correction', label: 'Sound Correction', labelTr: 'Ses Düzeltme', complexityBase: 5, recommendedGames: ['bubble-catch', 'paint-words'] },
      { id: 'word_correction', label: 'Word Correction', labelTr: 'Kelime Düzeltme', complexityBase: 9, recommendedGames: ['word-bridge', 'rhythm-run'] },
      { id: 'phrase_correction', label: 'Phrase Correction', labelTr: 'İfade Düzeltme', complexityBase: 13, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
  dyslexia: {
    disorder: 'dyslexia',
    labelTr: 'Disleksi',
    emoji: '📖',
    stages: [
      { id: 'letter_recognition', label: 'Letter Recognition', labelTr: 'Harf Tanıma', complexityBase: 1, recommendedGames: ['lost-letter', 'crystal-match'] },
      { id: 'sound_matching', label: 'Sound Matching', labelTr: 'Ses Eşleştirme', complexityBase: 5, recommendedGames: ['crystal-match', 'bubble-catch'] },
      { id: 'word_reading', label: 'Word Reading', labelTr: 'Kelime Okuma', complexityBase: 9, recommendedGames: ['paint-words', 'bubble-catch'] },
      { id: 'sentence_reading', label: 'Sentence Reading', labelTr: 'Cümle Okuma', complexityBase: 13, recommendedGames: ['word-bridge', 'story-keeper'] },
      { id: 'story_reading', label: 'Story Reading', labelTr: 'Hikaye Okuma', complexityBase: 17, recommendedGames: ['story-keeper', 'puzzle-boss'] },
    ],
  },
};

export const DISORDER_LABELS: Record<TherapyDisorder, string> = {
  articulation: 'Artikülasyon (Telaffuz)',
  stuttering: 'Kekemelik',
  apraxia: 'Apraksi',
  aphasia: 'Afazi',
  phonological: 'Fonolojik Bozukluk',
  dyslexia: 'Disleksi',
};

export function getPathway(disorder: TherapyDisorder): DisorderPathway {
  return DISORDER_PATHWAYS[disorder];
}

export function getStageForLevel(disorder: TherapyDisorder, level: number): PathwayStage {
  const pathway = getPathway(disorder);
  const stageCount = pathway.stages.length;
  const index = Math.min(Math.floor((level - 1) / 3), stageCount - 1);
  return pathway.stages[index];
}

export function getStageIndexForLevel(disorder: TherapyDisorder, level: number): number {
  const pathway = getPathway(disorder);
  return Math.min(Math.floor((level - 1) / 3), pathway.stages.length - 1);
}
