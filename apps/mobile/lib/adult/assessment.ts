import type { AssessmentResult } from './types';

export const ASSESSMENT_PHRASES = [
  { id: '1', text: 'Merhaba, ben konuşma terapisi yapıyorum.', focus: 'fluency' },
  { id: '2', text: 'Roket hızla gökyüzüne yükseldi.', focus: 'pronunciation' },
  { id: '3', text: 'Bugün kendimi güvenli ve hazır hissediyorum.', focus: 'confidence' },
];

export function buildAssessmentResult(params: {
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  rhythmScore: number;
  confidenceScore: number;
  phonemeAnalysis: Record<string, number>;
  transcript: string;
}): AssessmentResult {
  const overall = Math.round(
    params.pronunciationScore * 0.3 +
    params.fluencyScore * 0.25 +
    params.speedScore * 0.15 +
    params.rhythmScore * 0.15 +
    params.confidenceScore * 0.15,
  );

  return {
    ...params,
    overallScore: overall,
    timestamp: new Date().toISOString(),
  };
}

export function getAssessmentLevelLabel(score: number): string {
  if (score >= 80) return 'Güçlü temel — ileri egzersizler önerilir';
  if (score >= 60) return 'Orta seviye — yapılandırılmış plan ideal';
  return 'Destekleyici plan — temel egzersizlerle başlayın';
}

export function estimateConfidenceFromRecording(params: {
  durationMs: number;
  peakMeteringDb: number | null;
  retryCount?: number;
}): number {
  let score = 70;
  if (params.durationMs < 1500) score -= 15;
  if (params.durationMs > 8000) score -= 5;
  if (params.peakMeteringDb != null && params.peakMeteringDb < -35) score -= 10;
  if (params.retryCount && params.retryCount > 2) score -= 10;
  return Math.max(30, Math.min(95, score));
}

export function estimateRhythmScore(fluencyScore: number, speedScore: number): number {
  const idealSpeed = Math.abs(speedScore - 75);
  const rhythmPenalty = idealSpeed > 20 ? 15 : idealSpeed > 10 ? 8 : 0;
  return Math.max(40, Math.min(95, fluencyScore - rhythmPenalty + 5));
}
