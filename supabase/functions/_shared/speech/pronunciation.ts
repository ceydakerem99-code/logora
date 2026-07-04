import type { LanguagePack } from './languages/types';
import type { PhonemeScore, WordScore } from './types';
import { buildConfusableMap, escapeRegex, normalizeText, tokenizeWords } from './utils';

function weightedPhonemeDistance(a: string, b: string, pack: LanguagePack): number {
  const confusables = buildConfusableMap(pack.confusables);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        const subCost = confusables.get(a[i - 1])?.has(b[j - 1]) ? 0.4 : 1.0;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + subCost);
      }
    }
  }
  return dp[m][n];
}

export function scoreWord(expected: string, transcribed: string, pack: LanguagePack): number {
  const e = normalizeText(expected, pack);
  const t = normalizeText(transcribed, pack);
  if (e === t) return 100;
  if (e.length === 0) return 0;
  const dist = weightedPhonemeDistance(e, t, pack);
  return Math.round(Math.max(0, 1 - dist / Math.max(e.length, t.length)) * 100);
}

function alignWords(
  expected: string[],
  transcribed: string[],
  pack: LanguagePack,
): Array<{ expected: string; transcribed: string | null }> {
  const m = expected.length;
  const n = transcribed.length;
  const GAP = -2;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) dp[i][0] = i * GAP;
  for (let j = 1; j <= n; j++) dp[0][j] = j * GAP;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const matchScore = scoreWord(expected[i - 1], transcribed[j - 1], pack) / 100;
      const scoreSub = dp[i - 1][j - 1] + (matchScore > 0.5 ? matchScore * 2 : matchScore - 1);
      dp[i][j] = Math.max(scoreSub, dp[i - 1][j] + GAP, dp[i][j - 1] + GAP);
    }
  }

  const alignment: Array<{ expected: string; transcribed: string | null }> = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const matchScore = scoreWord(expected[i - 1], transcribed[j - 1], pack) / 100;
      const scoreSub = dp[i - 1][j - 1] + (matchScore > 0.5 ? matchScore * 2 : matchScore - 1);
      if (Math.abs(dp[i][j] - scoreSub) < 0.001) {
        alignment.unshift({ expected: expected[i - 1], transcribed: transcribed[j - 1] });
        i--;
        j--;
        continue;
      }
    }
    if (i > 0 && dp[i][j] === dp[i - 1][j] + GAP) {
      alignment.unshift({ expected: expected[i - 1], transcribed: null });
      i--;
    } else {
      j--;
    }
  }
  return alignment;
}

export function analyzePhonemeAccuracy(
  expectedWord: string,
  transcribedWord: string | null,
  pack: LanguagePack,
): PhonemeScore[] {
  const confusables = buildConfusableMap(pack.confusables);
  const e = normalizeText(expectedWord, pack);
  if (!transcribedWord) {
    return Array.from(new Set(e.split('')))
      .filter((c) => c.trim())
      .map((phoneme) => ({
        phoneme: phoneme.toUpperCase(),
        expected: (e.match(new RegExp(escapeRegex(phoneme), 'g')) || []).length,
        matched: 0,
        accuracy: 0,
      }));
  }

  const t = normalizeText(transcribedWord, pack);
  const scores: PhonemeScore[] = [];
  const seen: Record<string, boolean> = {};

  for (const ch of e) {
    if (!ch.trim() || seen[ch]) continue;
    seen[ch] = true;

    const expectedCount = (e.match(new RegExp(escapeRegex(ch), 'g')) || []).length;
    const transcribedCount = (t.match(new RegExp(escapeRegex(ch), 'g')) || []).length;
    let matched = Math.min(transcribedCount, expectedCount);

    if (matched < expectedCount) {
      const altSet = confusables.get(ch);
      if (altSet) {
        let partial = 0;
        for (const alt of altSet) {
          const altInT = (t.match(new RegExp(escapeRegex(alt), 'g')) || []).length;
          const altInE = (e.match(new RegExp(escapeRegex(alt), 'g')) || []).length;
          partial += Math.max(0, altInT - altInE) * 0.5;
        }
        matched += Math.min(expectedCount - matched, partial);
      }
    }

    scores.push({
      phoneme: ch.toUpperCase(),
      expected: expectedCount,
      matched: Math.round(matched),
      accuracy: expectedCount > 0 ? Math.min(100, Math.round((matched / expectedCount) * 100)) : 100,
    });
  }
  return scores;
}

export function aggregatePhonemeScores(wordScores: WordScore[]): Record<string, number> {
  const totals = new Map<string, { sumWeighted: number; totalExpected: number }>();
  for (const ws of wordScores) {
    for (const ps of ws.phonemeDetails) {
      const entry = totals.get(ps.phoneme) ?? { sumWeighted: 0, totalExpected: 0 };
      entry.sumWeighted += ps.accuracy * ps.expected;
      entry.totalExpected += ps.expected;
      totals.set(ps.phoneme, entry);
    }
  }
  const result: Record<string, number> = {};
  for (const [phoneme, { sumWeighted, totalExpected }] of totals) {
    result[phoneme] = totalExpected > 0 ? Math.round(sumWeighted / totalExpected) : 0;
  }
  return result;
}

export function scorePronunciation(
  expectedText: string,
  transcript: string,
  pack: LanguagePack,
): { score: number; wordScores: WordScore[]; phonemeAnalysis: Record<string, number> } {
  const expectedWords = tokenizeWords(expectedText, pack);
  const transcribedWords = tokenizeWords(transcript, pack);
  if (expectedWords.length === 0) return { score: 0, wordScores: [], phonemeAnalysis: {} };

  const aligned = alignWords(expectedWords, transcribedWords, pack);
  const wordScores: WordScore[] = aligned.map(({ expected, transcribed }) => {
    const accuracy = transcribed !== null ? scoreWord(expected, transcribed, pack) : 0;
    return {
      expected,
      transcribed,
      accuracy,
      phonemeDetails: analyzePhonemeAccuracy(expected, transcribed, pack),
    };
  });

  const totalWeight = wordScores.reduce((sum, ws) => sum + ws.expected.length, 0);
  const weightedSum = wordScores.reduce((sum, ws) => sum + ws.accuracy * ws.expected.length, 0);
  const score = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  return { score, wordScores, phonemeAnalysis: aggregatePhonemeScores(wordScores) };
}

export function syllabify(word: string, pack: LanguagePack): string[] {
  const vowelSet = new Set(pack.vowels);
  const isVowel = (ch: string) => vowelSet.has(ch);
  const w = normalizeText(word, pack).replace(/\s/g, '');
  if (!w.length) return [];

  const syllables: string[] = [];
  let current = '';
  for (let i = 0; i < w.length; i++) {
    current += w[i];
    if (!isVowel(w[i])) continue;
    const remaining = w.length - i - 1;
    if (remaining === 0) {
      syllables.push(current);
      current = '';
    } else if (remaining === 1) {
      if (isVowel(w[i + 1])) {
        syllables.push(current);
        current = '';
      }
    } else {
      const next1 = w[i + 1];
      const next2 = w[i + 2];
      if (isVowel(next1) || isVowel(next2)) {
        syllables.push(current);
        current = '';
      } else {
        current += w[i + 1];
        syllables.push(current);
        current = '';
        i++;
      }
    }
  }
  if (current.length) {
    if (syllables.length) syllables[syllables.length - 1] += current;
    else syllables.push(current);
  }
  return syllables;
}

export function countSyllables(word: string, pack: LanguagePack): number {
  const count = syllabify(word, pack).length;
  return Math.max(1, count);
}
