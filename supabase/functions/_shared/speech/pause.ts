import type { PauseMetrics, WhisperSegment, WhisperWord } from './types';
import {
  LONG_PAUSE_THRESHOLD_S,
  SHORT_PAUSE_THRESHOLD_S,
  UNUSUAL_PAUSE_THRESHOLD_S,
} from './constants';
import { clamp } from './utils';

export function scorePauses(
  segments?: WhisperSegment[],
  words?: WhisperWord[],
): PauseMetrics {
  const empty: PauseMetrics = {
    score: 100,
    pauseCount: 0,
    totalPauseDuration: 0,
    averagePauseDuration: 0,
    longestPause: 0,
    unusualStopCount: 0,
  };

  const timeEntries = words ?? segments;
  if (!timeEntries || timeEntries.length < 2) return empty;

  const pauses: number[] = [];
  let unusualStopCount = 0;

  for (let i = 1; i < timeEntries.length; i++) {
    const gap = timeEntries[i].start - timeEntries[i - 1].end;
    if (gap > SHORT_PAUSE_THRESHOLD_S) pauses.push(gap);
    if (gap > UNUSUAL_PAUSE_THRESHOLD_S) unusualStopCount++;
  }

  const totalPauseDuration = pauses.reduce((a, b) => a + b, 0);
  const longestPause = pauses.length ? Math.max(...pauses) : 0;
  const averagePauseDuration = pauses.length ? totalPauseDuration / pauses.length : 0;

  let score = 100;
  score -= unusualStopCount * 12;
  score -= Math.max(0, pauses.length - 3) * 4;
  if (longestPause > UNUSUAL_PAUSE_THRESHOLD_S) score -= 10;

  return {
    score: clamp(Math.round(score), 0, 100),
    pauseCount: pauses.length,
    totalPauseDuration: Math.round(totalPauseDuration * 1000) / 1000,
    averagePauseDuration: Math.round(averagePauseDuration * 1000) / 1000,
    longestPause: Math.round(longestPause * 1000) / 1000,
    unusualStopCount,
  };
}
