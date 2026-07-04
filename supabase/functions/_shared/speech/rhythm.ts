import type { RhythmMetrics, WhisperSegment, WhisperWord } from './types';
import { clamp } from './utils';

export function scoreRhythm(
  durationSeconds: number,
  segments?: WhisperSegment[],
  words?: WhisperWord[],
): RhythmMetrics {
  const empty: RhythmMetrics = {
    score: 50,
    timingConsistency: 0.5,
    pacingBalance: 0.5,
    averageWordDuration: 0,
    rhythmVariance: 0,
  };

  const timeEntries = words ?? segments;
  if (!timeEntries?.length || durationSeconds <= 0) return empty;

  const durations = timeEntries.map((e) => e.end - e.start).filter((d) => d > 0);
  if (!durations.length) return empty;

  const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
  const variance =
    durations.reduce((sum, d) => sum + (d - avg) ** 2, 0) / durations.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = avg > 0 ? stdDev / avg : 1;

  const intervals: number[] = [];
  for (let i = 1; i < timeEntries.length; i++) {
    intervals.push(timeEntries[i].start - timeEntries[i - 1].start);
  }
  const intervalAvg = intervals.length
    ? intervals.reduce((a, b) => a + b, 0) / intervals.length
    : 0;
  const intervalVar = intervals.length
    ? intervals.reduce((s, v) => s + (v - intervalAvg) ** 2, 0) / intervals.length
    : 0;

  const timingConsistency = clamp(1 - coefficientOfVariation, 0, 1);
  const pacingBalance = clamp(1 - Math.sqrt(intervalVar) / Math.max(intervalAvg, 0.01), 0, 1);
  const score = clamp(Math.round((timingConsistency * 0.55 + pacingBalance * 0.45) * 100), 0, 100);

  return {
    score,
    timingConsistency: Math.round(timingConsistency * 100) / 100,
    pacingBalance: Math.round(pacingBalance * 100) / 100,
    averageWordDuration: Math.round(avg * 1000) / 1000,
    rhythmVariance: Math.round(variance * 10000) / 10000,
  };
}
