/** @deprecated Use @logora/shared/design — kept for backward compat */
import { CHILD_THEME, COLORS, SPACING, RADIUS, SHADOW, GRADIENTS } from '@logora/shared/design';

export const CHILD_UI = {
  purple: CHILD_THEME.colors.primary,
  purpleDark: '#5548E6',
  purpleLight: CHILD_THEME.colors.secondary + '33',
  yellow: CHILD_THEME.colors.accent,
  yellowBg: CHILD_THEME.colors.accent + '33',
  green: CHILD_THEME.colors.success,
  greenBg: CHILD_THEME.colors.success + '22',
  bg: CHILD_THEME.colors.background,
  bgSoft: COLORS.borderLight,
  card: CHILD_THEME.colors.surface,
  border: CHILD_THEME.colors.border,
  text: CHILD_THEME.colors.textPrimary,
  textMuted: CHILD_THEME.colors.textMuted,
  textSecondary: CHILD_THEME.colors.textSecondary,
  micSize: 96,
  radius: RADIUS.lg,
  radiusLg: RADIUS.card,
  radiusPill: RADIUS.pill,
  shadow: SHADOW.glow,
  cardShadow: SHADOW.card,
} as const;

export const WORD_ILLUSTRATIONS: Record<string, string> = {
  koala: '🐨', kedi: '🐱', köpek: '🐶', kuş: '🐦', koyun: '🐑', arı: '🐝',
  balık: '🐟', panda: '🐼', tilki: '🦊', baykuş: '🦉', tavşan: '🐰',
  elma: '🍎', araba: '🚗', top: '⚽', güneş: '☀️', yıldız: '⭐',
};

export function getWordIllustration(word: string): string {
  const key = word.toLowerCase().replace(/[^a-zçğıöşü]/gi, '');
  return WORD_ILLUSTRATIONS[key] ?? '🗣️';
}

export function getWordFirstLetter(word: string): string {
  return word.trim().charAt(0).toUpperCase() || 'K';
}
