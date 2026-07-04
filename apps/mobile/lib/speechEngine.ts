/**
 * @deprecated Import from '@logora/shared/speech' instead.
 * Thin re-export for backward compatibility with existing mobile imports.
 */
export {
  analyzeSpeech,
  analyzeNoSpeech,
  analyzeOffline,
  scorePronunciation,
  scoreFluency,
  scoreSpeed,
  scorePauses,
  scoreRhythm,
  compareSpeechSessions,
  getRetrySupport,
  getDifficultyAdjustment,
  syllabify,
  TURKISH_VOWELS,
  TURKISH_CONSONANTS,
  ALL_TURKISH_PHONEMES,
  PERFORMANCE_DISCLAIMER,
} from '@logora/shared/speech';

export type {
  SpeechAnalysisResult,
  PhonemeScore,
  WordScore,
  FluencyMetrics,
  SpeedMetrics,
  PauseMetrics,
  RhythmMetrics,
  WhisperVerboseResult,
  WhisperSegment,
  WhisperWord,
  SpeechComparisonDelta,
  RetrySupport,
  AudienceFeedback,
} from '@logora/shared/speech';

import { analyzeNoSpeech as noSpeech } from '@logora/shared/speech';

/** @deprecated Use analyzeNoSpeech */
export function analyzeOffline(expectedText: string) {
  return noSpeech(expectedText, 'Çevrimdışı mod: Ses analizi yapılamadı.');
}
