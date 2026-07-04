import type { SpeechPrompt } from '../../../../lib/kids/games';
import { HIDDEN_CHESTS, getQuestsForWorld, type HiddenChest } from '../../../../lib/kids/hiddenRewards';
import { getWorld, type WorldId } from '../../../../lib/kids/worlds';

export interface ChestHuntRound {
  id: string;
  chest: HiddenChest;
  targetWord: string;
  expectedText: string;
  clueText: string;
  mapHint: string;
}

const EXTRA_WORDS: Partial<Record<WorldId, string[]>> = {
  'whisper-forest': ['Ağaç', 'Orman', 'Yaprak', 'Fısıltı'],
  'space-echo': ['Roket', 'Yıldız', 'Uzay', 'Yankı'],
  'bubble-ocean': ['Su', 'Balık', 'Dalga', 'Köpük'],
  'candy-kingdom': ['Şeker', 'Jöle', 'Tatlı', 'Krallık'],
  'magic-library': ['Masal', 'Kitap', 'Kelime', 'Büyü'],
  'dream-mountain': ['Cesur', 'Dağ', 'Rüya', 'Kapı'],
  'reward-island': ['Hazine', 'Altın', 'Kum', 'Ada'],
};

const FALLBACK_SPOTS: Array<{ mapX: number; mapY: number; label: string; emoji: string }> = [
  { mapX: 0.25, mapY: 0.35, label: 'Gizli Koruluk', emoji: '🌿' },
  { mapX: 0.72, mapY: 0.42, label: 'Gizli Koy', emoji: '🪨' },
  { mapX: 0.48, mapY: 0.68, label: 'Gizemli Yol', emoji: '🛤️' },
];

export function buildChestHuntSession(
  worldId: WorldId,
  prompts: SpeechPrompt[],
  count: number
): ChestHuntRound[] {
  const worldChests = HIDDEN_CHESTS.filter((c) => c.worldId === worldId);
  const quests = getQuestsForWorld(worldId);
  const extra = EXTRA_WORDS[worldId] ?? [];

  const words = [
    ...prompts.map((p) => ({ display: p.displayText, expected: p.expectedText })),
    ...quests.map((q) => ({ display: q.speechWord, expected: q.speechWord })),
    ...extra.map((w) => ({ display: w, expected: w })),
  ];

  const rounds: ChestHuntRound[] = [];

  for (let i = 0; i < count; i++) {
    const word = words[i] ?? words[words.length - 1] ?? { display: 'Hazine', expected: 'Hazine' };
    const baseChest = worldChests[i];
    const fallback = FALLBACK_SPOTS[i % FALLBACK_SPOTS.length];

    const chest: HiddenChest = baseChest ?? {
      id: `${worldId}-hunt-${i}`,
      worldId,
      label: fallback.label,
      emoji: '📦',
      hint: getWorld(worldId).environmentDescription[0] ?? 'Haritaya dikkatli bak!',
      crystalReward: 2,
      mapX: fallback.mapX,
      mapY: fallback.mapY,
    };

    rounds.push({
      id: `hunt-${i}`,
      chest,
      targetWord: word.display,
      expectedText: word.expected,
      clueText: `"${word.display}" kelimesini söyle.`,
      mapHint: chest.hint,
    });
  }

  return rounds;
}

export function resolveWorldId(raw?: string): WorldId {
  const ids: WorldId[] = [
    'whisper-forest',
    'space-echo',
    'bubble-ocean',
    'candy-kingdom',
    'magic-library',
    'dream-mountain',
    'reward-island',
  ];
  if (raw && ids.includes(raw as WorldId)) return raw as WorldId;
  return 'whisper-forest';
}
