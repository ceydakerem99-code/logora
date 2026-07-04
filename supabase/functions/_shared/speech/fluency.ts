import type { LanguagePack } from './languages/types';
import type { FluencyMetrics, WhisperSegment, WhisperWord } from './types';
import { LONG_PAUSE_THRESHOLD_S, SHORT_PAUSE_THRESHOLD_S } from './constants';
import { clamp, normalizeText } from './utils';
import { syllabify } from './pronunciation';

function detectStutters(words: WhisperWord[], pack: LanguagePack): { stutterCount: number; repetitionCount: number } {
  let stutterCount = 0;
  let repetitionCount = 0;
  for (let i = 1; i < words.length; i++) {
    const prev = normalizeText(words[i - 1].word, pack);
    const curr = normalizeText(words[i].word, pack);
    if (prev === curr) {
      repetitionCount++;
      stutterCount++;
      continue;
    }
    const syllables = syllabify(curr, pack);
    if (syllables.length > 0 && prev === syllables[0]) stutterCount++;
  }
  return { stutterCount, repetitionCount };
}

export function scoreFluency(
  pack: LanguagePack,
  segments?: WhisperSegment[],
  words?: WhisperWord[],
): FluencyMetrics {
  const empty: FluencyMetrics = {
    score: 0,
    stutterCount: 0,
    repetitionCount: 0,
    longPauseCount: 0,
    averagePauseDuration: 0,
    speechContinuity: 0,
    smoothness: 0,
  };

  const timeEntries = words ?? segments;
  if (!timeEntries || timeEntries.length < 2) return empty;

  const pauses: number[] = [];
  let longPauseCount = 0;
  for (let i = 1; i < timeEntries.length; i++) {
    const gap = timeEntries[i].start - timeEntries[i - 1].end;
    if (gap > SHORT_PAUSE_THRESHOLD_S) {
      pauses.push(gap);
      if (gap > LONG_PAUSE_THRESHOLD_S) longPauseCount++;
    }
  }

  const { stutterCount, repetitionCount } = words ? detectStutters(words, pack) : { stutterCount: 0, repetitionCount: 0 };
  const avgPause = pauses.length ? pauses.reduce((a, b) => a + b, 0) / pauses.length : 0;
  const totalDuration = timeEntries[timeEntries.length - 1].end - timeEntries[0].start;
  const totalPauseTime = pauses.reduce((a, b) => a + b, 0);
  const speechContinuity = totalDuration > 0 ? Math.max(0, 1 - totalPauseTime / totalDuration) : 1;

  let score = 100;
  score -= longPauseCount * 8;
  score -= (pauses.length - longPauseCount) * 3;
  score -= stutterCount * 10;
  score = score * (0.5 + 0.5 * speechContinuity);

  const smoothness = clamp(Math.round((1 - repetitionCount / Math.max(1, timeEntries.length)) * 100), 0, 100);

  return {
    score: clamp(Math.round(score), 0, 100),
    stutterCount,
    repetitionCount,
    longPauseCount,
    averagePauseDuration: Math.round(avgPause * 1000) / 1000,
    speechContinuity: Math.round(speechContinuity * 100) / 100,
    smoothness,
  };
}
