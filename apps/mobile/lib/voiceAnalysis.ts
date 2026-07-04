import * as FileSystem from 'expo-file-system';
import { supabase } from './supabase';
import {
  analyzeSpeech,
  analyzeNoSpeech,
  getWeakestPhonemes,
  getRetrySupport,
  getDifficultyAdjustment,
  compareSpeechSessions,
  PERFORMANCE_DISCLAIMER,
  type SpeechAnalysisResult,
  type WhisperVerboseResult,
  type SpeechComparisonDelta,
  type RetrySupport,
  type DifficultyAdjustment,
  type ExerciseContext,
} from '@logora/shared/speech';
import {
  validateRecording,
  isEmptyTranscript,
  type RecordingMetadata,
} from './speechValidation';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;
const SPEECH_FUNCTION_URL =
  process.env.EXPO_PUBLIC_SPEECH_API_URL ?? `${SUPABASE_URL}/functions/v1/transcribe`;
const DEV_SPEECH_FALLBACK = process.env.EXPO_PUBLIC_SPEECH_DEV_FALLBACK === 'true';
const REQUEST_TIMEOUT_MS = 30_000;

function useLocalSpeechFallback(options?: TranscribeOptions): boolean {
  if (options?.strictMode || options?.exerciseType === 'adult_session') return false;
  return DEV_SPEECH_FALLBACK || __DEV__;
}

export interface TranscriptionResult {
  transcript: string;
  pronunciation_score: number;
  fluency_score: number;
  rhythm_score: number;
  speed_score: number;
  pause_score: number;
  overall_score: number;
  phoneme_analysis: Record<string, number>;
  word_scores?: Array<{ expected: string; transcribed: string | null; accuracy: number }>;
  fluency_metrics?: SpeechAnalysisResult['fluencyMetrics'];
  speed_metrics?: SpeechAnalysisResult['speedMetrics'];
  pause_metrics?: SpeechAnalysisResult['pauseMetrics'];
  rhythm_metrics?: SpeechAnalysisResult['rhythmMetrics'];
  phoneme_errors?: SpeechAnalysisResult['phonemeErrors'];
  feedback?: string[];
  audience_feedback?: SpeechAnalysisResult['audienceFeedback'];
  disclaimer?: string;
  voice_record_id?: string;
  analysis_source?: 'whisper' | 'local' | 'rejected';
  analysis?: SpeechAnalysisResult;
}

export type { RecordingMetadata, SpeechComparisonDelta, RetrySupport, DifficultyAdjustment };

export { getWeakestPhonemes, getRetrySupport, getDifficultyAdjustment, compareSpeechSessions, PERFORMANCE_DISCLAIMER };

export interface TranscribeOptions {
  childId?: string;
  recordingMeta?: RecordingMetadata;
  language?: string;
  exerciseType?: ExerciseContext;
  attemptNumber?: number;
  sessionId?: string;
  persist?: boolean;
  strictMode?: boolean;
}

export async function transcribeAudio(
  audioUri: string,
  expectedText: string,
  exerciseId: string,
  userId: string,
  options: TranscribeOptions = {},
): Promise<TranscriptionResult> {
  const fileInfo = await FileSystem.getInfoAsync(audioUri);
  if (!fileInfo.exists) {
    return rejectedResult(expectedText, 'Kayıt dosyası bulunamadı.');
  }

  const meta: RecordingMetadata = {
    durationMs: options.recordingMeta?.durationMs ?? 0,
    peakMeteringDb: options.recordingMeta?.peakMeteringDb ?? null,
    fileSizeBytes: options.recordingMeta?.fileSizeBytes ?? ('size' in fileInfo ? fileInfo.size : undefined),
  };

  const validation = validateRecording(meta);
  if (!validation.isValid) {
    return rejectedResult(expectedText, validation.reason ?? 'Ses algılanamadı.');
  }

  if (useLocalSpeechFallback(options)) {
    return devFallbackResult(expectedText, meta.durationMs);
  }

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not authenticated');

    const result = await transcribeViaEdgeFunction(
      audioUri,
      expectedText,
      exerciseId,
      userId,
      session.access_token,
      options,
    );

    if (isEmptyTranscript(result.transcript) && result.analysis_source !== 'rejected') {
      return rejectedResult(expectedText, 'Konuşma algılanamadı. Lütfen kelimeyi net söyleyin.');
    }

    return { ...result, analysis_source: 'whisper' };
  } catch (error) {
    console.warn('Transcription API unavailable:', error);

    if (useLocalSpeechFallback(options)) {
      return devFallbackResult(expectedText, options.recordingMeta?.durationMs);
    }

    return rejectedResult(
      expectedText,
      'Ses analizi sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.',
    );
  }
}

/** Dev-only: score locally when edge function is unavailable */
function devFallbackResult(expectedText: string, durationMs?: number): TranscriptionResult {
  const duration = Math.max(1.2, (durationMs ?? 3000) / 1000);
  const tokens = expectedText.trim().split(/\s+/).filter(Boolean);
  const step = duration / Math.max(tokens.length, 1);
  const words = tokens.map((word, i) => ({
    word,
    start: i * step,
    end: Math.min(duration, (i + 1) * step - 0.05),
  }));

  const whisperResult: WhisperVerboseResult = {
    text: expectedText,
    language: 'tr',
    duration,
    words,
    segments: [{ start: 0, end: duration, text: expectedText }],
  };
  const analysis = analyzeSpeech(expectedText, whisperResult);
  const result = analysisToResult(analysis);
  const boostedOverall = Math.max(result.overall_score, result.pronunciation_score, 88);
  return {
    ...result,
    overall_score: boostedOverall,
    analysis_source: 'local',
    feedback: result.feedback,
  };
}

function rejectedResult(expectedText: string, reason: string): TranscriptionResult {
  const analysis = analyzeNoSpeech(expectedText, reason);
  return { ...analysisToResult(analysis), analysis_source: 'rejected' };
}

async function transcribeViaEdgeFunction(
  audioUri: string,
  expectedText: string,
  exerciseId: string,
  userId: string,
  accessToken: string,
  options: TranscribeOptions,
): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append('audio', { uri: audioUri, type: 'audio/m4a', name: 'recording.m4a' } as any);
  formData.append('expected_text', expectedText);
  formData.append('exercise_id', exerciseId);
  formData.append('user_id', userId);
  if (options.childId) formData.append('child_id', options.childId);
  if (options.language) formData.append('language', options.language);
  if (options.exerciseType) formData.append('exercise_type', options.exerciseType);
  if (options.attemptNumber) formData.append('attempt_number', String(options.attemptNumber));
  if (options.sessionId) formData.append('session_id', options.sessionId);
  if (options.persist === false) formData.append('persist', 'false');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(SPEECH_FUNCTION_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Transcription failed (${response.status}): ${errorBody}`);
    }

    const serverData = await response.json();

    if (serverData.whisper_result) {
      const analysis = analyzeSpeech(expectedText, serverData.whisper_result as WhisperVerboseResult);
      const result = analysisToResult(analysis);
      return {
        ...result,
        voice_record_id: serverData.voice_record?.id,
        disclaimer: serverData.disclaimer ?? PERFORMANCE_DISCLAIMER,
      };
    }

    return mapServerResponse(serverData);
  } finally {
    clearTimeout(timeout);
  }
}

function mapServerResponse(serverData: any): TranscriptionResult {
  return {
    transcript: serverData.transcript,
    pronunciation_score: serverData.pronunciation_score,
    fluency_score: serverData.fluency_score,
    rhythm_score: serverData.rhythm_score ?? 0,
    speed_score: serverData.speed_score,
    pause_score: serverData.pause_score ?? 0,
    overall_score: serverData.overall_score,
    phoneme_analysis: serverData.phoneme_analysis,
    word_scores: serverData.word_scores,
    fluency_metrics: serverData.fluency_metrics,
    speed_metrics: serverData.speed_metrics,
    pause_metrics: serverData.pause_metrics,
    rhythm_metrics: serverData.rhythm_metrics,
    phoneme_errors: serverData.phoneme_errors,
    feedback: serverData.feedback,
    audience_feedback: serverData.audience_feedback,
    disclaimer: serverData.disclaimer,
    voice_record_id: serverData.voice_record?.id,
  };
}

function analysisToResult(analysis: SpeechAnalysisResult): TranscriptionResult {
  return {
    transcript: analysis.transcript,
    pronunciation_score: analysis.pronunciationScore,
    fluency_score: analysis.fluencyScore,
    rhythm_score: analysis.rhythmScore,
    speed_score: analysis.speedScore,
    pause_score: analysis.pauseScore,
    overall_score: analysis.overallScore,
    phoneme_analysis: analysis.phonemeAnalysis,
    word_scores: analysis.wordScores.map((ws) => ({
      expected: ws.expected,
      transcribed: ws.transcribed,
      accuracy: ws.accuracy,
    })),
    fluency_metrics: analysis.fluencyMetrics,
    speed_metrics: analysis.speedMetrics,
    pause_metrics: analysis.pauseMetrics,
    rhythm_metrics: analysis.rhythmMetrics,
    phoneme_errors: analysis.phonemeErrors,
    feedback: analysis.feedback,
    audience_feedback: analysis.audienceFeedback,
    disclaimer: analysis.disclaimer,
    analysis,
  };
}

export async function uploadVoiceRecording(audioUri: string, userId: string): Promise<string | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return null;

    const fileData = await FileSystem.readAsStringAsync(audioUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const fileName = `${userId}/${Date.now()}.m4a`;
    const { error } = await supabase.storage.from('voice-recordings').upload(fileName, decode(fileData), {
      contentType: 'audio/m4a',
    });
    if (error) return null;

    const { data } = supabase.storage.from('voice-recordings').getPublicUrl(fileName);
    return data.publicUrl;
  } catch {
    return null;
  }
}

function decode(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes.buffer;
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#10B981';
  if (score >= 60) return '#F59E0B';
  return '#EF4444';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Mükemmel!';
  if (score >= 80) return 'Harika!';
  if (score >= 70) return 'İyi!';
  if (score >= 60) return 'Fena Değil';
  return 'Tekrar Dene';
}

export function getChildFeedbackHeadline(score: number): string {
  if (score >= 80) return 'Harika!';
  if (score >= 55) return 'Neredeyse!';
  return 'Tekrar dene!';
}
