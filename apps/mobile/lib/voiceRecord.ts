import { supabase } from './supabase';
import { isMissingColumnError } from './dbErrors';
import type { VoiceRecord } from '@logora/shared/types/database';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function asUuidOrNull(value: string | null | undefined): string | null {
  if (!value) return null;
  return UUID_RE.test(value) ? value : null;
}

/** Columns added in speech-engine migrations — absent on older databases. */
const EXTENDED_VOICE_RECORD_COLUMNS = [
  'rhythm_score',
  'pause_score',
  'word_scores',
  'fluency_metrics',
  'speed_metrics',
  'pause_metrics',
  'rhythm_metrics',
  'phoneme_errors',
  'feedback',
  'audience_feedback',
  'analysis_version',
  'language',
  'exercise_type',
  'attempt_number',
  'session_id',
  'analysis_payload',
] as const;

function toCoreVoiceRecord(record: VoiceRecordInsert): Record<string, unknown> {
  return {
    user_id: record.user_id,
    child_id: record.child_id,
    exercise_id: asUuidOrNull(record.exercise_id),
    custom_exercise_id: asUuidOrNull(record.custom_exercise_id),
    audio_url: record.audio_url || 'local-recording',
    duration_seconds: record.duration_seconds,
    transcript: record.transcript,
    expected_text: record.expected_text,
    pronunciation_score: record.pronunciation_score,
    fluency_score: record.fluency_score,
    speed_score: record.speed_score,
    overall_score: record.overall_score,
    phoneme_analysis: record.phoneme_analysis,
    therapist_notes: record.therapist_notes,
  };
}

function withExtendedFields(
  core: Record<string, unknown>,
  record: VoiceRecordInsert,
): Record<string, unknown> {
  return {
    ...core,
    rhythm_score: record.rhythm_score,
    pause_score: record.pause_score,
  };
}

function stripExtendedVoiceColumns(record: Record<string, unknown>): Record<string, unknown> {
  const payload = { ...record };
  for (const column of EXTENDED_VOICE_RECORD_COLUMNS) {
    delete payload[column];
  }
  return payload;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

export type VoiceRecordInsert = {
  user_id: string | null;
  child_id: string | null;
  exercise_id?: string | null;
  custom_exercise_id?: string | null;
  audio_url: string;
  duration_seconds?: number | null;
  transcript?: string | null;
  expected_text?: string | null;
  pronunciation_score?: number | null;
  fluency_score?: number | null;
  speed_score?: number | null;
  rhythm_score?: number | null;
  pause_score?: number | null;
  overall_score?: number | null;
  phoneme_analysis?: Record<string, number> | null;
  therapist_notes?: string | null;
};

export async function insertVoiceRecord(
  record: VoiceRecordInsert,
): Promise<VoiceRecord | null> {
  const core = toCoreVoiceRecord(record);

  const attempts: Record<string, unknown>[] = [
    core,
    withExtendedFields(core, record),
  ];

  let lastError: unknown = null;

  for (const payload of attempts) {
    const { data, error } = await supabase
      .from('voice_records')
      .insert(payload)
      .select()
      .single();

    if (!error && data) {
      return data as VoiceRecord;
    }

    lastError = error;
    const message = getErrorMessage(error);
    if (!isMissingColumnError(message)) {
      break;
    }

    const { data: fallbackData, error: fallbackError } = await supabase
      .from('voice_records')
      .insert(stripExtendedVoiceColumns(payload))
      .select()
      .single();

    if (!fallbackError && fallbackData) {
      return fallbackData as VoiceRecord;
    }

    lastError = fallbackError;
    if (!isMissingColumnError(getErrorMessage(fallbackError))) {
      break;
    }
  }

  if (__DEV__) {
    console.debug('Voice record save skipped:', getErrorMessage(lastError));
  }
  return null;
}
