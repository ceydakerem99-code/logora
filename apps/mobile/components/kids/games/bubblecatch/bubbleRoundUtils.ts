import type { SpeechPrompt } from '../../../../lib/kids/games';
import type { BubbleLayout } from './BubbleCatchBubble';

const BUBBLE_COLORS = ['#F472B6', '#38BDF8', '#A78BFA', '#34D399', '#FBBF24', '#FB7185'];

const SLOT_LAYOUTS: Array<{ left: string; top: string; size: number }> = [
  { left: '8%', top: '6%', size: 96 },
  { left: '58%', top: '2%', size: 88 },
  { left: '72%', top: '28%', size: 82 },
  { left: '18%', top: '38%', size: 110 },
  { left: '52%', top: '42%', size: 92 },
];

const OCEAN_DECOYS = ['Balik', 'Deniz', 'Su', 'Dalg', 'Mercan', 'Yunus', 'Kum', 'Dalga'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildRoundBubbles(target: SpeechPrompt, pool: SpeechPrompt[], roundIndex: number): BubbleLayout[] {
  const targetWord = target.displayText;
  const decoyWords = shuffle(
    [
      ...pool.filter((p) => p.displayText !== targetWord).map((p) => p.displayText),
      ...OCEAN_DECOYS.filter((w) => w.toLowerCase() !== targetWord.toLowerCase()),
    ].slice(0, 12)
  ).slice(0, SLOT_LAYOUTS.length - 1);

  const slots = shuffle(SLOT_LAYOUTS.map((s, i) => ({ ...s, index: i })));
  const targetSlotIndex = roundIndex % slots.length;
  const { index: _ti, ...targetSlot } = slots[targetSlotIndex];

  const bubbles: BubbleLayout[] = [
    {
      id: `target-${roundIndex}`,
      word: targetWord,
      color: BUBBLE_COLORS[roundIndex % BUBBLE_COLORS.length],
      isTarget: true,
      left: targetSlot.left,
      top: targetSlot.top,
      size: targetSlot.size,
      floatSeed: roundIndex,
    },
  ];

  decoyWords.forEach((word, i) => {
    const slot = slots[(targetSlotIndex + 1 + i) % slots.length];
    bubbles.push({
      id: `decoy-${roundIndex}-${i}`,
      word,
      color: BUBBLE_COLORS[(roundIndex + i + 1) % BUBBLE_COLORS.length],
      isTarget: false,
      left: slot.left,
      top: slot.top,
      size: slot.size - 8,
      floatSeed: roundIndex + i + 2,
    });
  });

  return bubbles;
}
