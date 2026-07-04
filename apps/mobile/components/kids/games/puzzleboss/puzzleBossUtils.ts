import type { AgeGroup } from '../../../../lib/kids/ageConfig';
import type { SpeechPrompt } from '../../../../lib/kids/games';

export interface PuzzleBossRound {
  id: string;
  step: number;
  puzzleText: string;
  guardianLine: string;
  expectedText: string;
  displayText: string;
  hint: string;
  examplePronunciation?: string;
}

const BOSS_PUZZLES: Record<AgeGroup, PuzzleBossRound[]> = {
  '3-5': [
    {
      id: 'b1',
      step: 1,
      puzzleText: 'Antik kapıyı açmak için kelimeyi söyle.',
      guardianLine: 'Taş Koruyucu: "Kapıyı açmak için kelimeyi söyle!"',
      expectedText: 'Kapı',
      displayText: 'KAPI',
      hint: 'Harabelerdeki büyük kapı!',
      examplePronunciation: 'Kapı',
    },
    {
      id: 'b2',
      step: 2,
      puzzleText: 'Kristal kelimesini fısılda.',
      guardianLine: 'Taş Koruyucu: "Kristal parlasın diye söyle!"',
      expectedText: 'Kristal',
      displayText: 'KRISTAL',
      hint: 'Parlayan bir hazine taşı!',
      examplePronunciation: 'Kristal',
    },
    {
      id: 'b3',
      step: 3,
      puzzleText: 'Koruyucuya güç kelimeni söyle.',
      guardianLine: 'Taş Koruyucu: "Son kelimeyi söyle, zayıflayayım!"',
      expectedText: 'Güç',
      displayText: 'GÜÇ',
      hint: 'Güç — kuvvet!',
      examplePronunciation: 'Güç',
    },
  ],
  '6-8': [
    {
      id: 'b4',
      step: 1,
      puzzleText: 'Birinci adımı çöz: bulmacanın adını söyle.',
      guardianLine: 'Taş Koruyucu: "Bulmacanın adını söyle!"',
      expectedText: 'Bulmaca',
      displayText: 'BULMACA',
      hint: 'Zorlu bir meydan okuma!',
      examplePronunciation: 'Bulmaca',
    },
    {
      id: 'b5',
      step: 2,
      puzzleText: 'Kuleyi çatlatmak için taş kelimesini söyle.',
      guardianLine: 'Taş Koruyucu: "Kuleyi çatlatmak için taş kelimesini söyle!"',
      expectedText: 'Taş',
      displayText: 'TAŞ',
      hint: 'Koruyucu kadar sert!',
      examplePronunciation: 'Taş',
    },
    {
      id: 'b6',
      step: 3,
      puzzleText: 'Parlayan kuleyi sesinle aydınlat.',
      guardianLine: 'Taş Koruyucu: "Işık kelimesi kuleyi yakacak!"',
      expectedText: 'Işık',
      displayText: 'IŞIK',
      hint: 'Kristalden gelen parlak ışık!',
      examplePronunciation: 'Işık',
    },
    {
      id: 'b7',
      step: 4,
      puzzleText: 'Son adım — rüya kelimesini söyle.',
      guardianLine: 'Taş Koruyucu: "Rüya kelimesi beni yenilgiye uğratır!"',
      expectedText: 'Rüya',
      displayText: 'RÜYA',
      hint: 'Rüya Dağı büyüsü!',
      examplePronunciation: 'Rüya',
    },
  ],
  '9-12': [
    {
      id: 'b8',
      step: 1,
      puzzleText: 'Koruyucu kapıyı kapıyor. Adını söyle.',
      guardianLine: 'Taş Koruyucu: "Adımı söyleyerek başla!"',
      expectedText: 'Koruyucu',
      displayText: 'KORUYUCU',
      hint: 'Patron koruyucu!',
      examplePronunciation: 'Koruyucu',
    },
    {
      id: 'b9',
      step: 2,
      puzzleText: 'Anahtar kelimeyle kristal mührünü kır.',
      guardianLine: 'Taş Koruyucu: "Kristal mührünü kır!"',
      expectedText: 'Kristal',
      displayText: 'KRISTAL',
      hint: 'Epik kristal gücü!',
      examplePronunciation: 'Kristal',
    },
    {
      id: 'b10',
      step: 3,
      puzzleText: 'Antik runu parçala — dağ kelimesini söyle.',
      guardianLine: 'Taş Koruyucu: "Dağ kelimesi taşları sallar!"',
      expectedText: 'Dağ',
      displayText: 'DAĞ',
      hint: 'Rüya Dağı\'nın kendisi!',
      examplePronunciation: 'Dağ',
    },
    {
      id: 'b11',
      step: 4,
      puzzleText: 'Son bulmaca: rüya kristalini aç.',
      guardianLine: 'Taş Koruyucu: "Son sır — rüya kelimesini söyle!"',
      expectedText: 'Rüya',
      displayText: 'RÜYA',
      hint: 'Rüya Dağı\'nın kalbi!',
      examplePronunciation: 'Rüya',
    },
  ],
};

function promptToRound(prompt: SpeechPrompt, index: number): PuzzleBossRound {
  return {
    id: `prompt-${index}`,
    step: index + 1,
    puzzleText: prompt.hint,
    guardianLine: `Taş Koruyucu: "${prompt.hint}"`,
    expectedText: prompt.expectedText,
    displayText: prompt.displayText,
    hint: prompt.examplePronunciation ?? prompt.expectedText,
    examplePronunciation: prompt.examplePronunciation,
  };
}

export function buildBossPuzzleRounds(ageGroup: AgeGroup, prompts: SpeechPrompt[], count: number): PuzzleBossRound[] {
  const fromPrompts = prompts.map((p, i) => promptToRound(p, i));
  const pool = [...BOSS_PUZZLES[ageGroup], ...fromPrompts];
  const unique: PuzzleBossRound[] = [];
  const seen = new Set<string>();

  for (const round of pool) {
    const key = round.expectedText.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ ...round, step: unique.length + 1 });
    if (unique.length >= count) break;
  }

  return unique.slice(0, count);
}

export function bossHpPercent(completedSteps: number, totalSteps: number): number {
  if (totalSteps <= 0) return 100;
  return Math.max(0, Math.round(((totalSteps - completedSteps) / totalSteps) * 100));
}

export function playerProgressPercent(completedSteps: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return Math.min(100, Math.round((completedSteps / totalSteps) * 100));
}
