import type { DisorderType, ExerciseType, MascotType, UserRole } from './types';

export const ROLE_LABELS: Record<UserRole, string> = {
  adult: 'Ben Danışanım',
  parent: 'Ben Ebeveynım',
  therapist: 'Ben Terapistim',
  admin: 'Yönetici',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  adult: 'Kendi terapi sürecimi yönetiyorum',
  parent: 'Çocuğum için terapi sürecini takip ediyorum',
  therapist: 'Danışanlarımın terapi sürecini yönetiyorum',
  admin: 'Platform yönetimi',
};

export const DISORDER_LABELS: Record<DisorderType, string> = {
  articulation: 'Artikülasyon',
  stuttering: 'Kekemelik',
  apraxia: 'Apraksi',
  aphasia: 'Afazi',
  phonological: 'Fonolojik Bozukluklar',
  dyslexia: 'Disleksi',
};

export const EXERCISE_LABELS: Record<ExerciseType, string> = {
  letter_repetition: 'Harf Tekrarı',
  syllable_repetition: 'Hece Tekrarı',
  word_repetition: 'Kelime Tekrarı',
  sentence_repetition: 'Cümle Tekrarı',
  story_reading: 'Hikaye Okuma',
  breathing: 'Nefes Egzersizi',
  pacing: 'Tempo Çalışması',
  rhythm_speaking: 'Ritimli Konuşma',
  naming: 'İsimlendirme',
  matching: 'Eşleştirme',
  word_finding: 'Kelime Bulma',
  sentence_completion: 'Cümle Tamamlama',
};

export const MASCOT_LABELS: Record<MascotType, string> = {
  panda: 'Panda',
  fox: 'Tilki',
  owl: 'Baykuş',
  rabbit: 'Tavşan',
};

export const LEVEL_XP_THRESHOLDS = [
  0, 50, 120, 200, 300, 420, 560, 720, 900, 1100,
  1320, 1560, 1820, 2100, 2400, 2720, 3060, 3420, 3800, 4200,
];

export const DISORDER_ICONS: Record<DisorderType, string> = {
  articulation: 'volume-high',
  stuttering: 'pulse',
  apraxia: 'brain',
  aphasia: 'chatbubbles',
  phonological: 'musical-notes',
  dyslexia: 'book',
};

export const MASCOT_COLORS: Record<MascotType, string> = {
  panda: '#1a1a2e',
  fox: '#e76f51',
  owl: '#6c5ce7',
  rabbit: '#fd79a8',
};

export const DIFFICULTY_LABELS = ['Çok Kolay', 'Kolay', 'Orta', 'Zor', 'Çok Zor'];

export const SCREEN_TIME_OPTIONS = [15, 30, 45, 60, 90, 120];

export const COLORS = {
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',
  secondary: '#F59E0B',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  text: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  childBg: '#F0E6FF',
  childAccent: '#7C3AED',
  coin: '#FFD700',
  starYellow: '#FFC107',
  gemPurple: '#A78BFA',
} as const;
