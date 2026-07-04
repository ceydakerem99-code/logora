import type { AgeGroup } from '../../../../lib/kids/ageConfig';
import type { SpeechPrompt } from '../../../../lib/kids/games';

export interface BridgeRound {
  id: string;
  before: string;
  after: string;
  correctWord: string;
  expectedText: string;
  options: string[];
  hint: string;
}

const PUZZLES: Record<AgeGroup, BridgeRound[]> = {
  '3-5': [
    { id: 'b1', before: 'Ben', after: '.', correctWord: 'mutluyum', expectedText: 'mutluyum', options: ['mutluyum', 'üzgünüm', 'yorgunum', 'açım'], hint: 'Nasıl hissediyorsun?' },
    { id: 'b2', before: 'Bu bir', after: '.', correctWord: 'elma', expectedText: 'elma', options: ['elma', 'araba', 'ev', 'su'], hint: 'Kırmızı bir meyve!' },
    { id: 'b3', before: 'Anne', after: 'verdi.', correctWord: 'elma', expectedText: 'elma', options: ['elma', 'muz', 'ekmek', 'süt'], hint: 'Tatlı bir atıştırmalık!' },
  ],
  '6-8': [
    { id: 'b4', before: 'Ben', after: 'gidiyorum.', correctWord: 'okula', expectedText: 'okula', options: ['okula', 'eve', 'parka', 'denize'], hint: 'Nerede öğrenirsin?' },
    { id: 'b5', before: 'Panda', after: 'yedi.', correctWord: 'yemek', expectedText: 'yemek', options: ['yemek', 'oyun', 'uyku', 'su'], hint: 'Lezzetli bir şey!' },
    { id: 'b6', before: 'Bugün', after: 'gittim.', correctWord: 'okula', expectedText: 'okula', options: ['okula', 'markete', 'sahile', 'ormana'], hint: 'Okul zamanı!' },
    { id: 'b7', before: 'Ben', after: 'seviyorum.', correctWord: 'muz', expectedText: 'muz', options: ['muz', 'kar', 'taş', 'rüzgar'], hint: 'Sarı bir meyve!' },
  ],
  '9-12': [
    { id: 'b8', before: 'Kristaller', after: '.', correctWord: 'parlıyor', expectedText: 'parlıyor', options: ['parlıyor', 'uyuyor', 'kaçıyor', 'gizleniyor'], hint: 'Parlak parlıyorlar!' },
    { id: 'b9', before: 'Maskotum benimle', after: 'çıktı.', correctWord: 'maceraya', expectedText: 'maceraya', options: ['maceraya', 'uyumaya', 'yemeye', 'eve'], hint: 'Bir macera!' },
    { id: 'b10', before: 'Şeker', after: 'parlıyor.', correctWord: 'krallığı', expectedText: 'krallığı', options: ['krallığı', 'dağı', 'denizi', 'ormanı'], hint: 'Şeker diyarı!' },
    { id: 'b11', before: 'Köprüyü', after: 'tamamladık.', correctWord: 'birlikte', expectedText: 'birlikte', options: ['birlikte', 'yavaşça', 'sessizce', 'hemen'], hint: 'Birlikte!' },
  ],
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildBridgeRounds(ageGroup: AgeGroup, prompts: SpeechPrompt[], count: number): BridgeRound[] {
  const pool = PUZZLES[ageGroup];
  const rounds = pool.slice(0, count).map((puzzle, i) => {
    const prompt = prompts[i];
    return {
      ...puzzle,
      options: shuffle(puzzle.options),
      expectedText: prompt?.expectedText.includes(puzzle.correctWord)
        ? puzzle.correctWord
        : puzzle.expectedText,
      hint: prompt?.hint ?? puzzle.hint,
    };
  });
  return rounds;
}

export function findSpokenOption(options: string[], transcript: string): string | undefined {
  const t = transcript.trim().toLowerCase();
  return options.find((o) => o.toLowerCase() === t || t.includes(o.toLowerCase()));
}
