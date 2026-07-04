import type { AdultThemeMode } from './types';

/** 8pt spacing system: 8 / 16 / 24 / 32 */
export const SP = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 24,
  pill: 999,
} as const;

export const MIN_TOUCH = 48;

/** Typography scale */
export const TYPE = {
  h1: { fontSize: 30, fontWeight: '700' as const, lineHeight: 38, letterSpacing: -0.4 },
  h2: { fontSize: 22, fontWeight: '600' as const, lineHeight: 28, letterSpacing: -0.2 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  caption: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
  label: { fontSize: 11, fontWeight: '600' as const, lineHeight: 14, letterSpacing: 0.8 },
} as const;

export interface AdultTheme {
  mode: AdultThemeMode;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryMuted: string;
  secondary: string;
  secondaryMuted: string;
  accent: string;
  accentMuted: string;
  success: string;
  warning: string;
  error: string;
  gradientStart: string;
  gradientEnd: string;
  gradientSoft: [string, string];
  chartPrimary: string;
  chartSecondary: string;
  chartFill: string;
  tabBar: string;
  shadow: string;
  glow: string;
}

export const ADULT_THEMES: Record<AdultThemeMode, AdultTheme> = {
  light: {
    mode: 'light',
    background: '#F5F3EF',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E5E1DA',
    text: '#1C1917',
    textSecondary: '#57534E',
    textMuted: '#A8A29E',
    primary: '#312E81',
    primaryMuted: '#EEF2FF',
    secondary: '#60A5FA',
    secondaryMuted: '#EFF6FF',
    accent: '#10B981',
    accentMuted: '#ECFDF5',
    success: '#10B981',
    warning: '#FB923C',
    error: '#F87171',
    gradientStart: '#1E1B4B',
    gradientEnd: '#3730A3',
    gradientSoft: ['#EEF2FF', '#F5F3EF'],
    chartPrimary: '#312E81',
    chartSecondary: '#60A5FA',
    chartFill: '#312E8118',
    tabBar: '#FFFFFF',
    shadow: '#1C191714',
    glow: '#312E8128',
  },
  dark: {
    mode: 'dark',
    background: '#0F1117',
    surface: '#1A1D26',
    surfaceElevated: '#22262F',
    border: '#2E3340',
    text: '#F5F5F4',
    textSecondary: '#A8A29E',
    textMuted: '#78716C',
    primary: '#818CF8',
    primaryMuted: '#1E1B4B',
    secondary: '#93C5FD',
    secondaryMuted: '#1E3A5F',
    accent: '#34D399',
    accentMuted: '#064E3B',
    success: '#34D399',
    warning: '#FDBA74',
    error: '#FCA5A5',
    gradientStart: '#0F0D24',
    gradientEnd: '#1E1B4B',
    gradientSoft: ['#1A1D26', '#0F1117'],
    chartPrimary: '#818CF8',
    chartSecondary: '#93C5FD',
    chartFill: '#818CF820',
    tabBar: '#1A1D26',
    shadow: '#00000050',
    glow: '#818CF840',
  },
};

export function getAdultTheme(mode: AdultThemeMode): AdultTheme {
  return ADULT_THEMES[mode];
}
