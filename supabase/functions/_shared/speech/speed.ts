import type { LanguagePack } from './languages/types';
import type { SpeedMetrics } from './types';
import { clamp, gaussianScore, tokenizeWords } from './utils';
import { countSyllables } from './pronunciation';

export function scoreSpeed(text: string, durationSeconds: number, pack: LanguagePack): SpeedMetrics {
  if (durationSeconds <= 0) {
    return {
      score: 50,
      wordsPerMinute: 0,
      syllablesPerSecond: 0,
      durationSeconds: 0,
      pace: 'too_slow',
      isWithinIdealRange: false,
    };
  }

  const words = tokenizeWords(text, pack);
  const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w, pack), 0);
  const wpm = (words.length / durationSeconds) * 60;
  const sps = totalSyllables / durationSeconds;

  const wpmScore = gaussianScore(wpm, pack.idealWpm.center, pack.idealWpm.sigma);
  const spsScore = gaussianScore(sps, pack.idealSyllablesPerSec.center, pack.idealSyllablesPerSec.sigma);
  const combined = wpmScore * 0.6 + spsScore * 0.4;

  let pace: SpeedMetrics['pace'] = 'balanced';
  if (wpm < pack.idealWpm.min) pace = 'too_slow';
  else if (wpm > pack.idealWpm.max) pace = 'too_fast';

  return {
    score: clamp(Math.round(combined), 0, 100),
    wordsPerMinute: Math.round(wpm * 10) / 10,
    syllablesPerSecond: Math.round(sps * 100) / 100,
    durationSeconds: Math.round(durationSeconds * 100) / 100,
    pace,
    isWithinIdealRange: wpm >= pack.idealWpm.min && wpm <= pack.idealWpm.max,
  };
}
