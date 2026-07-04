import type { LanguagePack } from './languages/types';
import type { PhonemeError, WordScore } from './types';
import { buildConfusableMap } from './utils';

/** Detect repeated weak phonemes for performance tracking (not diagnosis). */
export function detectPhonemeErrors(
  wordScores: WordScore[],
  phonemeAnalysis: Record<string, number>,
  pack: LanguagePack,
): PhonemeError[] {
  const confusables = buildConfusableMap(pack.confusables);
  const errors: PhonemeError[] = [];

  for (const [phoneme, accuracy] of Object.entries(phonemeAnalysis)) {
    if (accuracy >= 70) continue;
    const lower = phoneme.toLowerCase();
    const exampleWord = wordScores.find((ws) =>
      ws.phonemeDetails.some((p) => p.phoneme === phoneme && p.accuracy < 70),
    );

    let detectedAs: string | undefined;
    if (exampleWord?.transcribed) {
      const confusableSet = confusables.get(lower);
      if (confusableSet) {
        for (const alt of confusableSet) {
          const inExpected = (exampleWord.expected.match(new RegExp(lower, 'g')) || []).length;
          const inTranscribed = (exampleWord.transcribed.match(new RegExp(alt, 'g')) || []).length;
          if (inTranscribed > inExpected) {
            detectedAs = alt.toUpperCase();
            break;
          }
        }
      }
    }

    errors.push({
      phoneme,
      expectedIn: exampleWord?.expected ?? '',
      detectedAs,
      accuracy,
      occurrences: wordScores.reduce(
        (sum, ws) =>
          sum + ws.phonemeDetails.filter((p) => p.phoneme === phoneme && p.accuracy < 70).length,
        0,
      ),
    });
  }

  return errors.sort((a, b) => a.accuracy - b.accuracy);
}

export function getStrongestPhonemes(phonemeAnalysis: Record<string, number>, limit = 3): string[] {
  return Object.entries(phonemeAnalysis)
    .filter(([, s]) => s >= 80)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([p]) => p);
}

export function getWeakestPhonemes(phonemeAnalysis: Record<string, number>, limit = 3): string[] {
  return Object.entries(phonemeAnalysis)
    .filter(([, s]) => s < 70)
    .sort(([, a], [, b]) => a - b)
    .slice(0, limit)
    .map(([p]) => p);
}
