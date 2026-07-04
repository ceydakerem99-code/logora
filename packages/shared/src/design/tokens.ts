/** Logora Premium Design System — 2026 mobile-first tokens */

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const RADIUS = {
  sm: 12,
  md: 18,
  lg: 24,
  card: 28,
  button: 20,
  pill: 999,
} as const;

export const COLORS = {
  primary: '#6C63FF',
  secondary: '#9B8CFF',
  accent: '#FFD93D',
  success: '#4CAF50',
  danger: '#FF6B6B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  borderLight: '#F1F5F9',
} as const;

export const ANIMATION = {
  fast: 200,
  normal: 300,
  slow: 500,
  spring: { damping: 14, stiffness: 180 },
} as const;

export const SHADOW = {
  card: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  soft: {
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  glow: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

export const GRADIENTS = {
  primary: ['#6C63FF', '#9B8CFF'] as const,
  accent: ['#FFD93D', '#FFC107'] as const,
  success: ['#4CAF50', '#66BB6A'] as const,
  childSky: ['#E8E4FF', '#FFF8E1', '#F8FAFC'] as const,
  progress: ['#6C63FF', '#9B8CFF', '#FFD93D'] as const,
} as const;
