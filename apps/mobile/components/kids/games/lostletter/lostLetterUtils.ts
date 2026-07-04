import type { AgeGroup } from '../../../../lib/kids/ageConfig';
import type { SpeechPrompt } from '../../../../lib/kids/games';

export type LetterForestState = 'sparkling' | 'selected' | 'hiding' | 'rescued';

export interface LostLetterRound {
  id: string;
  letter: string;
  displayText: string;
  expectedText: string;
  hint: string;
  examplePronunciation?: string;
  forestX: number;
  forestY: number;
}

const FOREST_POSITIONS = [
  { x: 0.14, y: 0.18 },
  { x: 0.78, y: 0.2 },
  { x: 0.48, y: 0.28 },
  { x: 0.22, y: 0.42 },
  { x: 0.68, y: 0.38 },
  { x: 0.84, y: 0.5 },
  { x: 0.36, y: 0.52 },
  { x: 0.55, y: 0.22 },
];

function promptToRound(prompt: SpeechPrompt, index: number): LostLetterRound {
  const pos = FOREST_POSITIONS[index % FOREST_POSITIONS.length];
  const letter = prompt.displayText.charAt(0) || prompt.expectedText.charAt(0);
  return {
    id: `letter-${index}`,
    letter,
    displayText: prompt.displayText,
    expectedText: prompt.expectedText,
    hint: prompt.hint,
    examplePronunciation: prompt.examplePronunciation,
    forestX: pos.x,
    forestY: pos.y,
  };
}

export function buildLostLetterRounds(prompts: SpeechPrompt[], count: number): LostLetterRound[] {
  return prompts.slice(0, count).map((p, i) => promptToRound(p, i));
}

export function extractLetterChar(round: LostLetterRound): string {
  return round.letter.toUpperCase();
}
