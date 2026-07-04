import type { MascotAccessory, MascotLevelReward } from './types';
import type { MascotType } from '@logora/shared/types/database';

export const MASCOT_ACCESSORIES: MascotAccessory[] = [
  { id: 'star-hat', name: 'Yıldız Şapka', emoji: '⭐', slot: 'hat', unlockLevel: 2 },
  { id: 'wizard-hat', name: 'Büyücü Şapkası', emoji: '🎩', slot: 'hat', unlockLevel: 4, mascots: ['owl'] },
  { id: 'crown', name: 'Taç', emoji: '👑', slot: 'crown', unlockLevel: 10 },
  { id: 'round-glasses', name: 'Yuvarlak Gözlük', emoji: '🤓', slot: 'glasses', unlockLevel: 3, mascots: ['owl', 'panda'] },
  { id: 'cool-glasses', name: 'Havalı Gözlük', emoji: '😎', slot: 'glasses', unlockLevel: 6, mascots: ['fox', 'rabbit'] },
  { id: 'hero-cape', name: 'Kahraman Pelerini', emoji: '🦸', slot: 'cape', unlockLevel: 5 },
  { id: 'magic-cape', name: 'Sihirli Pelerin', emoji: '✨', slot: 'cape', unlockLevel: 8, mascots: ['owl'] },
  { id: 'backpack', name: 'Macera Çantası', emoji: '🎒', slot: 'backpack', unlockLevel: 2 },
  { id: 'crystal-pack', name: 'Kristal Çanta', emoji: '💎', slot: 'backpack', unlockLevel: 7 },
];

export const MASCOT_LEVEL_REWARDS: MascotLevelReward[] = [
  { level: 2, type: 'accessory', rewardId: 'star-hat', label: 'Yıldız Şapka' },
  { level: 2, type: 'accessory', rewardId: 'backpack', label: 'Macera Çantası' },
  { level: 3, type: 'mascot_unlock', rewardId: 'fox', label: 'Tilki maskotu açıldı!' },
  { level: 3, type: 'accessory', rewardId: 'round-glasses', label: 'Yuvarlak Gözlük' },
  { level: 4, type: 'emote', rewardId: 'wave', label: 'El sallama emote' },
  { level: 4, type: 'accessory', rewardId: 'wizard-hat', label: 'Büyücü Şapkası' },
  { level: 5, type: 'mascot_unlock', rewardId: 'owl', label: 'Baykuş maskotu açıldı!' },
  { level: 5, type: 'accessory', rewardId: 'hero-cape', label: 'Kahraman Pelerini' },
  { level: 6, type: 'animation', rewardId: 'spin-upgrade', label: 'Gelişmiş dönüş animasyonu' },
  { level: 6, type: 'accessory', rewardId: 'cool-glasses', label: 'Havalı Gözlük' },
  { level: 7, type: 'mascot_unlock', rewardId: 'rabbit', label: 'Tavşan maskotu açıldı!' },
  { level: 7, type: 'accessory', rewardId: 'crystal-pack', label: 'Kristal Çanta' },
  { level: 8, type: 'accessory', rewardId: 'magic-cape', label: 'Sihirli Pelerin' },
  { level: 10, type: 'accessory', rewardId: 'crown', label: 'Taç' },
  { level: 10, type: 'animation', rewardId: 'confetti-upgrade', label: 'Konfeti kutlaması' },
];

export function getUnlockedAccessories(level: number): MascotAccessory[] {
  return MASCOT_ACCESSORIES.filter((a) => a.unlockLevel <= level);
}

export function getAccessoryById(id: string): MascotAccessory | undefined {
  return MASCOT_ACCESSORIES.find((a) => a.id === id);
}

export function getLevelRewards(level: number): MascotLevelReward[] {
  return MASCOT_LEVEL_REWARDS.filter((r) => r.level === level);
}

export function getAvailableAccessoriesForChild(level: number, mascot: import('@logora/shared/types/database').MascotType) {
  return getUnlockedAccessories(level).filter(
    (a) => !a.mascots || a.mascots.includes(mascot),
  );
}
