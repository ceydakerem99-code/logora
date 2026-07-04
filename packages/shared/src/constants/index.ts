import type { DisorderType, ExerciseType, MascotType, UserRole } from '../types/database';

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

export const DISORDER_ICONS: Record<DisorderType, string> = {
  articulation: 'volume-high',
  stuttering: 'pulse',
  apraxia: 'brain',
  aphasia: 'chatbubbles',
  phonological: 'musical-notes',
  dyslexia: 'book',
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
  lion: 'Aslan',
  panda: 'Panda',
  fox: 'Tilki',
  owl: 'Baykuş',
  rabbit: 'Tavşan',
};

export const MASCOT_COLORS: Record<MascotType, string> = {
  lion: '#F59E0B',
  panda: '#1a1a2e',
  fox: '#e76f51',
  owl: '#6c5ce7',
  rabbit: '#fd79a8',
};

export const LEVEL_XP_THRESHOLDS = [
  0, 50, 120, 200, 300, 420, 560, 720, 900, 1100,
  1320, 1560, 1820, 2100, 2400, 2720, 3060, 3420, 3800, 4200,
];

export const DIFFICULTY_LABELS = ['Çok Kolay', 'Kolay', 'Orta', 'Zor', 'Çok Zor'];

import { COLORS as DS_COLORS } from '../design/tokens';

export const COLORS = {
  primary: DS_COLORS.primary,
  primaryLight: DS_COLORS.secondary,
  primaryDark: '#5548E6',
  secondary: DS_COLORS.accent,
  secondaryLight: '#FFE566',
  success: DS_COLORS.success,
  error: DS_COLORS.danger,
  warning: '#FFB347',
  info: '#3B82F6',
  background: DS_COLORS.background,
  surface: DS_COLORS.surface,
  surfaceAlt: DS_COLORS.borderLight,
  text: DS_COLORS.textPrimary,
  textSecondary: DS_COLORS.textSecondary,
  textTertiary: DS_COLORS.textMuted,
  border: DS_COLORS.border,
  borderLight: DS_COLORS.borderLight,
  white: '#FFFFFF',
  black: '#000000',
  childBg: DS_COLORS.background,
  childAccent: DS_COLORS.accent,
  coin: DS_COLORS.accent,
} as const;

export const SCREEN_TIME_OPTIONS = [15, 30, 45, 60, 90, 120];

export const MAX_RECORDING_DURATION = 120;
export const MIN_RECORDING_DURATION = 1;
