import type { SpeechAnalysisResult, SpeechComparisonDelta } from '@logora/shared/speech';
import { compareSpeechSessions } from '@logora/shared/speech';

export function compareVoiceRecords(
  previous: Partial<SpeechAnalysisResult> & {
    pronunciation_score?: number;
    fluency_score?: number;
    rhythm_score?: number;
    speed_score?: number;
    overall_score?: number;
    speed_metrics?: SpeechAnalysisResult['speedMetrics'];
    phoneme_analysis?: Record<string, number>;
  },
  current: Partial<SpeechAnalysisResult> & {
    pronunciation_score?: number;
    fluency_score?: number;
    rhythm_score?: number;
    speed_score?: number;
    overall_score?: number;
    speed_metrics?: SpeechAnalysisResult['speedMetrics'];
    phoneme_analysis?: Record<string, number>;
  },
): SpeechComparisonDelta {
  const toAnalysis = (r: typeof previous) => ({
    pronunciationScore: r.pronunciationScore ?? r.pronunciation_score ?? 0,
    fluencyScore: r.fluencyScore ?? r.fluency_score ?? 0,
    rhythmScore: r.rhythmScore ?? r.rhythm_score ?? 0,
    speedScore: r.speedScore ?? r.speed_score ?? 0,
    overallScore: r.overallScore ?? r.overall_score ?? 0,
    speedMetrics: (r.speedMetrics ?? r.speed_metrics ?? { wordsPerMinute: 0 }) as SpeechAnalysisResult['speedMetrics'],
    phonemeAnalysis: r.phonemeAnalysis ?? r.phoneme_analysis ?? {},
  });

  return compareSpeechSessions(toAnalysis(previous), toAnalysis(current));
}

export function aggregatePhonemeHeatmap(
  records: Array<{ phoneme_analysis?: Record<string, number> | null }>,
): Record<string, { sum: number; count: number; avg: number }> {
  const map: Record<string, { sum: number; count: number; avg: number }> = {};
  for (const record of records) {
    if (!record.phoneme_analysis) continue;
    for (const [phoneme, score] of Object.entries(record.phoneme_analysis)) {
      if (!map[phoneme]) map[phoneme] = { sum: 0, count: 0, avg: 0 };
      map[phoneme].sum += score;
      map[phoneme].count += 1;
      map[phoneme].avg = Math.round(map[phoneme].sum / map[phoneme].count);
    }
  }
  return map;
}

export function buildTrendSeries(
  records: Array<{ created_at: string; overall_score?: number | null; pronunciation_score?: number | null }>,
) {
  return records
    .slice()
    .reverse()
    .map((r) => ({
      date: new Date(r.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      overall: r.overall_score ?? 0,
      pronunciation: r.pronunciation_score ?? 0,
    }));
}
