/**
 * Logora Speech Analysis Service
 *
 * Scalable voice-processing layer used by mobile (kids/adult), web (therapist/parent),
 * and Supabase Edge Functions.
 *
 * Pipeline: Record → Validate → STT (Whisper) → Analyze → Score → Persist → Feedback
 *
 * IMPORTANT: Performance metrics only — NOT for medical diagnosis.
 */

export {
  analyzeSpeech,
  analyzeNoSpeech,
  compareSpeechSessions,
  getRetrySupport,
  getDifficultyAdjustment,
  serializeAnalysisForStorage,
  scorePronunciation,
  scoreFluency,
  scoreSpeed,
  scorePauses,
  scoreRhythm,
  getWeakestPhonemes,
  getStrongestPhonemes,
  detectPhonemeErrors,
  getLanguagePack,
  LANGUAGE_PACKS,
  PERFORMANCE_DISCLAIMER,
  ENGINE_VERSION,
  SCORE_WEIGHTS,
} from '../../packages/shared/src/speech';

export type {
  SpeechAnalysisResult,
  SpeechComparisonDelta,
  RetrySupport,
  DifficultyAdjustment,
  AudienceFeedback,
  PhonemeError,
  WhisperVerboseResult,
} from '../../packages/shared/src/speech';
