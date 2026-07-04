import { COLORS, SPACING, RADIUS, SHADOW, GRADIENTS } from './tokens';

export type AppMode = 'child' | 'adult' | 'parent' | 'therapist';

export interface ModeTheme {
  mode: AppMode;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    success: string;
    danger: string;
    background: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    border: string;
  };
  spacing: typeof SPACING;
  radius: typeof RADIUS;
  shadow: typeof SHADOW;
  gradients: typeof GRADIENTS;
  /** Mode-specific UX flags */
  showMascot: boolean;
  usePlayfulIcons: boolean;
  tabBarHeight: number;
}

const base = {
  spacing: SPACING,
  radius: RADIUS,
  shadow: SHADOW,
  gradients: GRADIENTS,
  tabBarHeight: 88,
};

/** Magical, game-first, mascot + motion */
export const CHILD_THEME: ModeTheme = {
  mode: 'child',
  colors: {
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    accent: COLORS.accent,
    success: COLORS.success,
    danger: COLORS.danger,
    background: COLORS.background,
    surface: COLORS.surface,
    textPrimary: COLORS.textPrimary,
    textSecondary: COLORS.textSecondary,
    textMuted: COLORS.textMuted,
    border: COLORS.border,
  },
  showMascot: true,
  usePlayfulIcons: true,
  ...base,
};

/** Clean, serious, data-first — no cartoon */
export const ADULT_THEME: ModeTheme = {
  mode: 'adult',
  colors: {
    primary: '#1E40AF',
    secondary: '#3B82F6',
    accent: '#0D9488',
    success: COLORS.success,
    danger: COLORS.danger,
    background: '#F8FAFC',
    surface: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
  },
  showMascot: false,
  usePlayfulIcons: false,
  ...base,
};

/** Safe, informative, warm */
export const PARENT_THEME: ModeTheme = {
  mode: 'parent',
  colors: {
    primary: COLORS.primary,
    secondary: '#B8A9FF',
    accent: '#FFB347',
    success: COLORS.success,
    danger: COLORS.danger,
    background: '#FAFBFF',
    surface: '#FFFFFF',
    textPrimary: COLORS.textPrimary,
    textSecondary: COLORS.textSecondary,
    textMuted: COLORS.textMuted,
    border: '#E8EAF6',
  },
  showMascot: false,
  usePlayfulIcons: false,
  ...base,
};

/** Clinical, efficient, chart-heavy */
export const THERAPIST_THEME: ModeTheme = {
  mode: 'therapist',
  colors: {
    primary: '#4338CA',
    secondary: '#6366F1',
    accent: '#0891B2',
    success: '#059669',
    danger: COLORS.danger,
    background: '#F1F5F9',
    surface: '#FFFFFF',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    border: '#CBD5E1',
  },
  showMascot: false,
  usePlayfulIcons: false,
  ...base,
};

export function getModeTheme(mode: AppMode): ModeTheme {
  switch (mode) {
    case 'child': return CHILD_THEME;
    case 'adult': return ADULT_THEME;
    case 'parent': return PARENT_THEME;
    case 'therapist': return THERAPIST_THEME;
  }
}
