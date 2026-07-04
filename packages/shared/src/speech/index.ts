export * from './types';
export * from './constants';
export * from './utils';
export * from './languages';
export * from './languages/types';
export * from './pronunciation';
export * from './fluency';
export * from './speed';
export * from './pause';
export * from './rhythm';
export * from './phoneme-errors';
export * from './feedback';
export * from './pipeline';

// Backward-compatible aliases
export { TURKISH_VOWELS, TURKISH_CONSONANTS, ALL_TURKISH_PHONEMES } from './languages/turkish-legacy';
export type { PhonemeScore, WordScore, FluencyMetrics, SpeedMetrics } from './types';
