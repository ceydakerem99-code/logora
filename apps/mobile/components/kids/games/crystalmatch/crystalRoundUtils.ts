import type { SpeechPrompt } from '../../../../lib/kids/games';

export interface CrystalSlot {
  id: string;
  label: string;
  expectedText: string;
  color: string;
  glowColor: string;
  isTarget: boolean;
}

const CRYSTAL_PALETTE = [
  { color: '#10B981', glow: '#34D399' },
  { color: '#8B5CF6', glow: '#A78BFA' },
  { color: '#0EA5E9', glow: '#38BDF8' },
  { color: '#F59E0B', glow: '#FBBF24' },
];

const FOREST_DECOYS = ['Arı', 'Ok', 'Uç', 'Koala', 'Muz', 'Top', 'Rüzgar', 'Limon', 'El', 'Kedi'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildRoundCrystals(target: SpeechPrompt, pool: SpeechPrompt[], roundIndex: number): CrystalSlot[] {
  const decoyTexts = shuffle(
    [
      ...pool.filter((p) => p.expectedText !== target.expectedText).map((p) => p.displayText),
      ...FOREST_DECOYS.filter((w) => w.toLowerCase() !== target.displayText.toLowerCase()),
    ].slice(0, 10)
  ).slice(0, 3);

  const labels = shuffle([target.displayText, ...decoyTexts]).slice(0, 4);
  const targetLabel = target.displayText;

  return labels.map((label, i) => {
    const palette = CRYSTAL_PALETTE[i % CRYSTAL_PALETTE.length];
    const isTarget = label === targetLabel;
    const fromPool = pool.find((p) => p.displayText === label);
    return {
      id: `crystal-${roundIndex}-${i}`,
      label,
      expectedText: fromPool?.expectedText ?? label,
      color: palette.color,
      glowColor: palette.glow,
      isTarget,
    };
  });
}

export function findMatchedCrystal(crystals: CrystalSlot[], transcript: string): CrystalSlot | undefined {
  const normalized = transcript.trim().toLowerCase();
  return crystals.find((c) => c.expectedText.toLowerCase() === normalized || c.label.toLowerCase() === normalized);
}
