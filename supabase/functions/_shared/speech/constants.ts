export const ENGINE_VERSION = '1.0.0';

export const PERFORMANCE_DISCLAIMER =
  'Bu analiz yalnızca konuşma performansını ölçer. Tıbbi tanı veya klinik değerlendirme sağlamaz.';

export const SCORE_WEIGHTS = {
  pronunciation: 0.45,
  fluency: 0.25,
  rhythm: 0.15,
  speed: 0.15,
} as const;

export const SHORT_PAUSE_THRESHOLD_S = 0.5;
export const LONG_PAUSE_THRESHOLD_S = 1.0;
export const UNUSUAL_PAUSE_THRESHOLD_S = 2.0;

export const DIFFICULTY_THRESHOLDS = {
  advance: 80,
  repeat: 55,
} as const;

export const RETRY_THRESHOLDS = {
  visualSupport: 60,
  examples: 50,
  slowerPrompts: 45,
} as const;
