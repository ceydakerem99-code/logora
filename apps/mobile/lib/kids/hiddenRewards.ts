import type { WorldId } from './worlds';

export interface HiddenChest {
  id: string;
  worldId: WorldId;
  label: string;
  emoji: string;
  hint: string;
  crystalReward: number;
  /** Normalized position on world hub */
  mapX: number;
  mapY: number;
}

export interface SideQuest {
  id: string;
  worldId: WorldId;
  title: string;
  description: string;
  emoji: string;
  speechWord: string;
  xpReward: number;
  coinReward: number;
}

export const HIDDEN_CHESTS: HiddenChest[] = [
  { id: 'whisper-forest-chest-1', worldId: 'whisper-forest', label: 'Ses Mağarası', emoji: '📦', hint: 'Ormanın derinliklerinde parlıyor', crystalReward: 3, mapX: 0.82, mapY: 0.72 },
  { id: 'whisper-forest-chest-2', worldId: 'whisper-forest', label: 'Yosun Sandığı', emoji: '🎁', hint: 'Parlayan ağacın altında', crystalReward: 2, mapX: 0.15, mapY: 0.78 },
  { id: 'space-echo-chest-1', worldId: 'space-echo', label: 'Yıldız Sandığı', emoji: '✨', hint: 'Kozmik portalın yanında', crystalReward: 3, mapX: 0.7, mapY: 0.6 },
  { id: 'bubble-ocean-chest-1', worldId: 'bubble-ocean', label: 'Mercan Hazinesi', emoji: '🐚', hint: 'Ritim kulesinin dibinde', crystalReward: 3, mapX: 0.2, mapY: 0.65 },
  { id: 'candy-kingdom-chest-1', worldId: 'candy-kingdom', label: 'Jöle Sandığı', emoji: '🍬', hint: 'Şeker şelalesinin arkasında', crystalReward: 3, mapX: 0.75, mapY: 0.55 },
  { id: 'magic-library-chest-1', worldId: 'magic-library', label: 'Uçan Kitap Sandığı', emoji: '📦', hint: 'Raflar arasında gizli', crystalReward: 4, mapX: 0.5, mapY: 0.75 },
  { id: 'dream-mountain-chest-1', worldId: 'dream-mountain', label: 'Koruyucu Sandığı', emoji: '👑', hint: 'Antik kapının önünde', crystalReward: 5, mapX: 0.35, mapY: 0.65 },
  { id: 'reward-island-chest-1', worldId: 'reward-island', label: 'Gizem Mağarası', emoji: '🏴‍☠️', hint: 'Kumsalın sonunda', crystalReward: 2, mapX: 0.6, mapY: 0.7 },
];

export const SIDE_QUESTS: SideQuest[] = [
  { id: 'whisper-forest-quest-1', worldId: 'whisper-forest', title: 'Yaprak Fısıltısı', description: 'Orman yaratığına "Merhaba" de', emoji: '🦋', speechWord: 'Merhaba', xpReward: 8, coinReward: 5 },
  { id: 'space-echo-quest-1', worldId: 'space-echo', title: 'Yıldız Selamı', description: 'Uzaya "Roket" de', emoji: '⭐', speechWord: 'Roket', xpReward: 10, coinReward: 6 },
  { id: 'bubble-ocean-quest-1', worldId: 'bubble-ocean', title: 'Balık Dostu', description: 'Balığa "Su" de', emoji: '🐠', speechWord: 'Su', xpReward: 10, coinReward: 6 },
  { id: 'candy-kingdom-quest-1', worldId: 'candy-kingdom', title: 'Şeker Arku', description: '"Şeker" kelimesini söyle', emoji: '🍭', speechWord: 'Şeker', xpReward: 12, coinReward: 8 },
  { id: 'magic-library-quest-1', worldId: 'magic-library', title: 'Kitap Büyüsü', description: '"Masal" kelimesini söyle', emoji: '📖', speechWord: 'Masal', xpReward: 12, coinReward: 8 },
  { id: 'dream-mountain-quest-1', worldId: 'dream-mountain', title: 'Koruyucu Meydan Okuması', description: '"Cesur" kelimesini söyle', emoji: '⚔️', speechWord: 'Cesur', xpReward: 20, coinReward: 15 },
];

export function getChestsForWorld(worldId: WorldId): HiddenChest[] {
  return HIDDEN_CHESTS.filter((c) => c.worldId === worldId);
}

export function getQuestsForWorld(worldId: WorldId): SideQuest[] {
  return SIDE_QUESTS.filter((q) => q.worldId === worldId);
}

export function getChest(id: string): HiddenChest | undefined {
  return HIDDEN_CHESTS.find((c) => c.id === id);
}
