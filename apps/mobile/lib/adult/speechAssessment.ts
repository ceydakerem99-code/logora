import type { TranscriptionResult } from '../voiceAnalysis';

export const ADULT_PASS_THRESHOLD = 70;
export const ADULT_PHONEME_THRESHOLD = 65;

export interface StrictSpeechResult extends TranscriptionResult {
  passed: boolean;
  completeness_score: number;
  weakest_phoneme: string | null;
  failure_reason?: string;
}

export function evaluateStrictSpeech(
  result: TranscriptionResult,
  expectedText: string,
  options?: { passThreshold?: number; phonemeThreshold?: number },
): StrictSpeechResult {
  const passThreshold = options?.passThreshold ?? ADULT_PASS_THRESHOLD;
  const phonemeThreshold = options?.phonemeThreshold ?? ADULT_PHONEME_THRESHOLD;

  if (result.analysis_source === 'rejected') {
    return {
      ...result,
      passed: false,
      completeness_score: 0,
      weakest_phoneme: null,
      failure_reason: result.feedback?.[0] ?? 'Konuşma algılanamadı.',
    };
  }

  const expectedWords = expectedText.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const spokenWords = result.transcript.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matched = expectedWords.filter((w) =>
    spokenWords.some((s) => s.includes(w.slice(0, Math.max(2, w.length - 1))) || w.includes(s.slice(0, 2))),
  );
  const completeness_score = expectedWords.length
    ? Math.round((matched.length / expectedWords.length) * 100)
    : result.overall_score;

  const phonemes = Object.entries(result.phoneme_analysis ?? {});
  const weakest = phonemes.sort((a, b) => a[1] - b[1])[0];
  const weakest_phoneme = weakest?.[0] ?? null;
  const weakestScore = weakest?.[1] ?? 100;

  let passed =
    result.overall_score >= passThreshold &&
    result.pronunciation_score >= passThreshold - 5 &&
    completeness_score >= passThreshold - 10 &&
    weakestScore >= phonemeThreshold;

  let failure_reason: string | undefined;
  if (!passed) {
    if (completeness_score < passThreshold - 10) failure_reason = 'Cümle eksik veya farklı söylendi.';
    else if (result.pronunciation_score < passThreshold - 5) failure_reason = 'Telaffuz eşiğin altında.';
    else if (weakestScore < phonemeThreshold && weakest_phoneme) {
      failure_reason = `“${weakest_phoneme.toUpperCase()}” sesinde zorlanma var.`;
    } else failure_reason = 'Skor yeterli değil. Tekrar deneyin.';
  }

  return {
    ...result,
    passed,
    completeness_score,
    weakest_phoneme,
    failure_reason,
  };
}
