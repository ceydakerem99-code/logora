import type { LanguagePack } from './languages/types';
import type {
  DifficultyAdjustment,
  RetrySupport,
  SpeechAnalysisResult,
  SpeechComparisonDelta,
  WhisperVerboseResult,
  WordScore,
} from './types';
import {
  DIFFICULTY_THRESHOLDS,
  ENGINE_VERSION,
  PERFORMANCE_DISCLAIMER,
  RETRY_THRESHOLDS,
  SCORE_WEIGHTS,
} from './constants';
import { getLanguagePack } from './languages';
import { scoreFluency } from './fluency';
import { detectPhonemeErrors } from './phoneme-errors';
import { scorePauses } from './pause';
import { aggregatePhonemeScores, analyzePhonemeAccuracy, scorePronunciation } from './pronunciation';
import { scoreRhythm } from './rhythm';
import { scoreSpeed } from './speed';
import { buildAudienceFeedback } from './feedback';
import { clamp, tokenizeWords } from './utils';

export interface AnalyzeSpeechOptions {
  language?: string;
  reason?: string;
}

export function analyzeSpeech(
  expectedText: string,
  whisperResult: WhisperVerboseResult,
  options: AnalyzeSpeechOptions = {},
): SpeechAnalysisResult {
  const pack = getLanguagePack(options.language ?? whisperResult.language ?? 'tr');
  const transcript = whisperResult.text ?? '';

  if (!transcript.trim()) {
    return analyzeNoSpeech(expectedText, options.reason ?? pack.feedback.noSpeech, pack);
  }

  const { score: pronunciationScore, wordScores, phonemeAnalysis } =
    scorePronunciation(expectedText, transcript, pack);

  const fluencyMetrics = scoreFluency(pack, whisperResult.segments, whisperResult.words);
  const speedMetrics = scoreSpeed(transcript, whisperResult.duration ?? 0, pack);
  const pauseMetrics = scorePauses(whisperResult.segments, whisperResult.words);
  const rhythmMetrics = scoreRhythm(
    whisperResult.duration ?? 0,
    whisperResult.segments,
    whisperResult.words,
  );

  const overallScore = clamp(
    Math.round(
      pronunciationScore * SCORE_WEIGHTS.pronunciation +
      fluencyMetrics.score * SCORE_WEIGHTS.fluency +
      rhythmMetrics.score * SCORE_WEIGHTS.rhythm +
      speedMetrics.score * SCORE_WEIGHTS.speed,
    ),
    0,
    100,
  );

  const phonemeErrors = detectPhonemeErrors(wordScores, phonemeAnalysis, pack);
  const audienceFeedback = buildAudienceFeedback(
    pronunciationScore,
    overallScore,
    fluencyMetrics,
    speedMetrics,
    wordScores,
    phonemeAnalysis,
    phonemeErrors,
    pack,
  );

  return {
    version: ENGINE_VERSION,
    language: pack.code,
    transcript,
    expectedText,
    pronunciationScore,
    fluencyScore: fluencyMetrics.score,
    rhythmScore: rhythmMetrics.score,
    speedScore: speedMetrics.score,
    pauseScore: pauseMetrics.score,
    overallScore,
    phonemeAnalysis,
    wordScores,
    fluencyMetrics,
    speedMetrics,
    pauseMetrics,
    rhythmMetrics,
    phonemeErrors,
    feedback: audienceFeedback.adult.messages,
    audienceFeedback,
    disclaimer: PERFORMANCE_DISCLAIMER,
  };
}

export function analyzeNoSpeech(
  expectedText: string,
  reason: string,
  pack: LanguagePack = getLanguagePack('tr'),
): SpeechAnalysisResult {
  const wordScores: WordScore[] = tokenizeWords(expectedText, pack).map((word) => ({
    expected: word,
    transcribed: null,
    accuracy: 0,
    phonemeDetails: analyzePhonemeAccuracy(word, null, pack),
  }));

  const phonemeAnalysis = aggregatePhonemeScores(wordScores);
  const fluencyMetrics = scoreFluency(pack);
  const speedMetrics = scoreSpeed('', 0, pack);
  const pauseMetrics = scorePauses();
  const rhythmMetrics = scoreRhythm(0);
  const phonemeErrors = detectPhonemeErrors(wordScores, phonemeAnalysis, pack);
  const audienceFeedback = buildAudienceFeedback(
    0, 0, fluencyMetrics, speedMetrics, wordScores, phonemeAnalysis, phonemeErrors, pack,
  );

  return {
    version: ENGINE_VERSION,
    language: pack.code,
    transcript: '',
    expectedText,
    pronunciationScore: 0,
    fluencyScore: 0,
    rhythmScore: 0,
    speedScore: 0,
    pauseScore: 0,
    overallScore: 0,
    phonemeAnalysis,
    wordScores,
    fluencyMetrics,
    speedMetrics,
    pauseMetrics,
    rhythmMetrics,
    phonemeErrors,
    feedback: [reason, ...audienceFeedback.adult.messages],
    audienceFeedback,
    disclaimer: PERFORMANCE_DISCLAIMER,
  };
}

export function compareSpeechSessions(
  previous: Pick<SpeechAnalysisResult, 'pronunciationScore' | 'fluencyScore' | 'rhythmScore' | 'speedScore' | 'overallScore' | 'speedMetrics' | 'phonemeAnalysis'>,
  current: Pick<SpeechAnalysisResult, 'pronunciationScore' | 'fluencyScore' | 'rhythmScore' | 'speedScore' | 'overallScore' | 'speedMetrics' | 'phonemeAnalysis'>,
): SpeechComparisonDelta {
  const improvedPhonemes: string[] = [];
  const declinedPhonemes: string[] = [];
  const allPhonemes = new Set([
    ...Object.keys(previous.phonemeAnalysis),
    ...Object.keys(current.phonemeAnalysis),
  ]);

  for (const p of allPhonemes) {
    const prev = previous.phonemeAnalysis[p] ?? 0;
    const curr = current.phonemeAnalysis[p] ?? 0;
    const delta = curr - prev;
    if (delta >= 10) improvedPhonemes.push(p);
    else if (delta <= -10) declinedPhonemes.push(p);
  }

  const overallDelta = current.overallScore - previous.overallScore;
  const summary =
    overallDelta >= 10 ? 'Belirgin performans artışı.' :
    overallDelta >= 3 ? 'Hafif iyileşme görülüyor.' :
    overallDelta <= -10 ? 'Bu turda performans düştü — tekrar pratik önerilir.' :
    overallDelta <= -3 ? 'Küçük bir gerileme, normal dalgalanma olabilir.' :
    'Performans stabil.';

  return {
    pronunciationDelta: current.pronunciationScore - previous.pronunciationScore,
    fluencyDelta: current.fluencyScore - previous.fluencyScore,
    rhythmDelta: current.rhythmScore - previous.rhythmScore,
    speedDelta: current.speedScore - previous.speedScore,
    overallDelta,
    wpmDelta: current.speedMetrics.wordsPerMinute - previous.speedMetrics.wordsPerMinute,
    improvedPhonemes,
    declinedPhonemes,
    summary,
  };
}

export function getRetrySupport(score: number, attempt: number, weakPhonemes: string[]): RetrySupport {
  return {
    increaseVisualSupport: score < RETRY_THRESHOLDS.visualSupport || attempt >= 2,
    showExamples: score < RETRY_THRESHOLDS.examples || attempt >= 3,
    slowerPrompts: score < RETRY_THRESHOLDS.slowerPrompts || attempt >= 2,
    repeatWeakPhonemes: weakPhonemes.slice(0, 3),
    encouragementLevel: score < 50 ? 'high' : score < 70 ? 'medium' : 'low',
  };
}

export function getDifficultyAdjustment(
  score: number,
  weakPhonemes: string[],
): DifficultyAdjustment {
  if (score >= DIFFICULTY_THRESHOLDS.advance) {
    return { action: 'advance', reason: 'Güçlü performans — zorluk artırılabilir.', targetPhonemes: [] };
  }
  if (score < DIFFICULTY_THRESHOLDS.repeat) {
    return {
      action: 'repeat',
      reason: 'Zayıf alanlar tekrar edilmeli.',
      targetPhonemes: weakPhonemes.slice(0, 3),
    };
  }
  return { action: 'maintain', reason: 'Mevcut zorluk uygun.', targetPhonemes: weakPhonemes.slice(0, 2) };
}

export function serializeAnalysisForStorage(result: SpeechAnalysisResult) {
  return {
    pronunciation_score: result.pronunciationScore,
    fluency_score: result.fluencyScore,
    rhythm_score: result.rhythmScore,
    speed_score: result.speedScore,
    pause_score: result.pauseScore,
    overall_score: result.overallScore,
    phoneme_analysis: result.phonemeAnalysis,
    word_scores: result.wordScores,
    fluency_metrics: result.fluencyMetrics,
    speed_metrics: result.speedMetrics,
    pause_metrics: result.pauseMetrics,
    rhythm_metrics: result.rhythmMetrics,
    phoneme_errors: result.phonemeErrors,
    feedback: result.feedback,
    audience_feedback: result.audienceFeedback,
    analysis_version: result.version,
    language: result.language,
    analysis_payload: result,
  };
}
