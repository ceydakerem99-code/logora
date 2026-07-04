import type { TranscriptionResult } from '../../voiceAnalysis';
import type { SimulationSessionSummary, SimulationTurnMetrics } from './types';

const FILLER_PATTERNS = [
  /\b(e+|ee+|eee+)\b/gi,
  /\b(şey|yani|işte|falan|filan|hani|yok|hani)\b/gi,
  /\b(ıı+|aa+|mm+|hmm+)\b/gi,
];

export function countFillerWords(transcript: string): number {
  let count = 0;
  for (const pattern of FILLER_PATTERNS) {
    const matches = transcript.match(pattern);
    count += matches?.length ?? 0;
  }
  return count;
}

export function buildTurnMetrics(
  result: TranscriptionResult,
  transcript: string,
): SimulationTurnMetrics {
  const fillerWordCount = countFillerWords(transcript);
  const pauseCount = result.pause_metrics?.pauseCount ?? 0;
  const hesitationCount = (result.fluency_metrics?.longPauseCount ?? 0)
    + (result.fluency_metrics?.repetitionCount ?? 0)
    + (result.fluency_metrics?.stutterCount ?? 0);
  const wpm = result.speed_metrics?.wordsPerMinute ?? 0;

  const wordScores = result.word_scores ?? [];
  const weakest = wordScores.sort((a, b) => a.accuracy - b.accuracy)[0];
  const strongest = wordScores.sort((a, b) => b.accuracy - a.accuracy)[0];

  const confidenceScore = Math.round(
    result.overall_score * 0.45
    + result.fluency_score * 0.25
    + Math.min(100, transcript.length * 1.2) * 0.15
    + Math.max(0, 100 - fillerWordCount * 8) * 0.15,
  );

  return {
    pronunciationScore: result.pronunciation_score,
    fluencyScore: result.fluency_score,
    speedScore: result.speed_score,
    overallScore: result.overall_score,
    pauseCount,
    hesitationCount,
    fillerWordCount,
    wordsPerMinute: Math.round(wpm),
    confidenceScore: Math.min(100, confidenceScore),
    weakestWord: weakest && weakest.accuracy < 75 ? weakest.expected : undefined,
    strongestMoment: strongest && strongest.accuracy >= 85 ? `"${strongest.expected}" net söylendi` : undefined,
    weakestMoment: weakest && weakest.accuracy < 70 ? `"${weakest.expected}" zorlandı` : undefined,
  };
}

export function buildSessionSummary(
  turnMetrics: SimulationTurnMetrics[],
  turnsCompleted: number,
): SimulationSessionSummary {
  if (turnMetrics.length === 0) {
    return {
      pronunciationScore: 0, fluencyScore: 0, speedScore: 0, overallScore: 0,
      confidenceScore: 0, hesitationCount: 0, fillerWordCount: 0, pauseCount: 0,
      wordsPerMinute: 0, turnsCompleted, strongestMoment: '—', weakestMoment: '—',
      highlights: [], improvements: ['Daha fazla tur tamamlayın'],
    };
  }

  const avg = (key: keyof SimulationTurnMetrics) =>
    Math.round(turnMetrics.reduce((a, m) => a + (m[key] as number), 0) / turnMetrics.length);

  const strongest = turnMetrics.find((m) => m.strongestMoment)?.strongestMoment ?? 'Akıcı anlar kaydedildi';
  const weakest = turnMetrics.find((m) => m.weakestMoment)?.weakestMoment ?? 'Belirgin zayıf an yok';

  const highlights: string[] = [];
  const improvements: string[] = [];

  if (avg('pronunciationScore') >= 75) highlights.push('Telaffuz tutarlı');
  else improvements.push('Telaffuz netliğini artırın');

  if (avg('fluencyScore') >= 75) highlights.push('Akıcı konuşma');
  else improvements.push('Duraklamaları bilinçli kullanın');

  if (avg('fillerWordCount') <= 2) highlights.push('Az dolgu sözcük');
  else improvements.push('“Şey, yani” gibi dolgu sözcükleri azaltın');

  if (avg('confidenceScore') >= 70) highlights.push('Özgüvenli ton');
  else improvements.push('Cümleleri tamamlamadan acele etmeyin');

  return {
    pronunciationScore: avg('pronunciationScore'),
    fluencyScore: avg('fluencyScore'),
    speedScore: avg('speedScore'),
    overallScore: avg('overallScore'),
    confidenceScore: avg('confidenceScore'),
    hesitationCount: turnMetrics.reduce((a, m) => a + m.hesitationCount, 0),
    fillerWordCount: turnMetrics.reduce((a, m) => a + m.fillerWordCount, 0),
    pauseCount: turnMetrics.reduce((a, m) => a + m.pauseCount, 0),
    wordsPerMinute: avg('wordsPerMinute'),
    turnsCompleted,
    strongestMoment: strongest,
    weakestMoment: weakest,
    highlights,
    improvements,
  };
}
