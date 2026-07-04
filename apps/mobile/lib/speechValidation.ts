import { AudioRecorder } from './audioRecorder';

export interface RecordingMetadata {
  durationMs: number;
  peakMeteringDb: number | null;
  fileSizeBytes?: number;
}

export interface RecordingValidation {
  isValid: boolean;
  reason?: string;
}

const MIN_DURATION_MS = 400;
const MIN_FILE_SIZE_BYTES = 800;
const MIN_PEAK_NORMALIZED = 0.06;

export function validateRecording(meta: RecordingMetadata): RecordingValidation {
  if (meta.durationMs < MIN_DURATION_MS) {
    return {
      isValid: false,
      reason: 'Kayıt çok kısa. Lütfen kelimeyi net bir şekilde söyleyin.',
    };
  }

  if (meta.fileSizeBytes != null && meta.fileSizeBytes < MIN_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      reason: 'Ses algılanamadı. Mikrofona daha yakın konuşmayı deneyin.',
    };
  }

  const peak = AudioRecorder.normalizeMeteringLevel(meta.peakMeteringDb);
  if (peak < MIN_PEAK_NORMALIZED) {
    return {
      isValid: false,
      reason: 'Ses algılanamadı. Lütfen yüksek sesle tekrar deneyin.',
    };
  }

  return { isValid: true };
}

export function isEmptyTranscript(transcript: string | null | undefined): boolean {
  return !transcript || transcript.trim().length === 0;
}
