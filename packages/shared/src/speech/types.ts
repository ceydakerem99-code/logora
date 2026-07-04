/** Speech Analysis Engine — performance metrics only. Not for diagnosis. */

export interface PhonemeScore {
  phoneme: string;
  expected: number;
  matched: number;
  accuracy: number;
}

export interface WordScore {
  expected: string;
  transcribed: string | null;
  accuracy: number;
  phonemeDetails: PhonemeScore[];
}

export interface FluencyMetrics {
  score: number;
  stutterCount: number;
  repetitionCount: number;
  longPauseCount: number;
  averagePauseDuration: number;
  speechContinuity: number;
  smoothness: number;
}

export interface SpeedMetrics {
  score: number;
  wordsPerMinute: number;
  syllablesPerSecond: number;
  durationSeconds: number;
  pace: 'too_slow' | 'balanced' | 'too_fast';
  isWithinIdealRange: boolean;
}

export interface PauseMetrics {
  score: number;
  pauseCount: number;
  totalPauseDuration: number;
  averagePauseDuration: number;
  longestPause: number;
  unusualStopCount: number;
}

export interface RhythmMetrics {
  score: number;
  timingConsistency: number;
  pacingBalance: number;
  averageWordDuration: number;
  rhythmVariance: number;
}

export interface PhonemeError {
  phoneme: string;
  expectedIn: string;
  detectedAs?: string;
  accuracy: number;
  occurrences: number;
}

export type FeedbackAudience = 'child' | 'adult' | 'therapist' | 'parent';

export interface AudienceFeedback {
  headline: string;
  messages: string[];
  encouragement: string;
  weakPhonemes?: string[];
  strongPhonemes?: string[];
  suggestions?: string[];
  mascotState?: 'celebrate' | 'encourage' | 'retry' | 'neutral';
}

export interface SpeechAnalysisResult {
  version: string;
  language: string;
  transcript: string;
  expectedText: string;
  pronunciationScore: number;
  fluencyScore: number;
  rhythmScore: number;
  speedScore: number;
  pauseScore: number;
  overallScore: number;
  phonemeAnalysis: Record<string, number>;
  wordScores: WordScore[];
  fluencyMetrics: FluencyMetrics;
  speedMetrics: SpeedMetrics;
  pauseMetrics: PauseMetrics;
  rhythmMetrics: RhythmMetrics;
  phonemeErrors: PhonemeError[];
  feedback: string[];
  audienceFeedback: Record<FeedbackAudience, AudienceFeedback>;
  disclaimer: string;
}

export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

export interface WhisperWord {
  word: string;
  start: number;
  end: number;
}

export interface WhisperVerboseResult {
  text: string;
  language: string;
  duration: number;
  segments?: WhisperSegment[];
  words?: WhisperWord[];
}

export interface SpeechComparisonDelta {
  pronunciationDelta: number;
  fluencyDelta: number;
  rhythmDelta: number;
  speedDelta: number;
  overallDelta: number;
  wpmDelta: number;
  improvedPhonemes: string[];
  declinedPhonemes: string[];
  summary: string;
}

export interface RetrySupport {
  increaseVisualSupport: boolean;
  showExamples: boolean;
  slowerPrompts: boolean;
  repeatWeakPhonemes: string[];
  encouragementLevel: 'high' | 'medium' | 'low';
}

export interface DifficultyAdjustment {
  action: 'advance' | 'repeat' | 'maintain';
  reason: string;
  targetPhonemes: string[];
}

export type ExerciseContext = 'kids_game' | 'adult_session' | 'assessment' | 'exercise' | 'story';
