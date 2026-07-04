import { MASCOT_ACCESSORIES } from '../../../lib/kids/mascot/accessories';
import {
  EYE_PALETTES,
  getFurPalettesForMascot,
  OUTFIT_PALETTES,
} from '../../../lib/kids/mascot/appearance';
import type { AccessorySlot, MascotAccessory } from '../../../lib/kids/mascot/types';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState } from '../../../lib/kids/mascot/types';

export type CustomizeCategory =
  | 'character'
  | 'fur'
  | 'outfit'
  | 'eyes'
  | 'hat'
  | 'glasses'
  | 'cape'
  | 'backpack'
  | 'crown'
  | 'emote';

export interface CustomizeTab {
  id: CustomizeCategory;
  label: string;
  emoji: string;
}

export const CUSTOMIZE_TABS: CustomizeTab[] = [
  { id: 'character', label: 'Karakter', emoji: '🧸' },
  { id: 'fur', label: 'Tüy', emoji: '🎨' },
  { id: 'outfit', label: 'Kıyafet', emoji: '👕' },
  { id: 'eyes', label: 'Göz', emoji: '👀' },
  { id: 'hat', label: 'Şapka', emoji: '🎩' },
  { id: 'glasses', label: 'Gözlük', emoji: '🤓' },
  { id: 'cape', label: 'Pelerin', emoji: '🦸' },
  { id: 'backpack', label: 'Çanta', emoji: '🎒' },
  { id: 'crown', label: 'Taç', emoji: '👑' },
  { id: 'emote', label: 'Emote', emoji: '😄' },
];

export interface MascotEmoteItem {
  id: string;
  name: string;
  emoji: string;
  unlockLevel: number;
  cost: number;
  mascotState: MascotState;
}

export const MASCOT_EMOTES: MascotEmoteItem[] = [
  { id: 'wave', name: 'El salla', emoji: '👋', unlockLevel: 2, cost: 0, mascotState: 'happy' },
  { id: 'cheer', name: 'Alkış', emoji: '🎉', unlockLevel: 3, cost: 30, mascotState: 'celebrate' },
  { id: 'think', name: 'Düşün', emoji: '🤔', unlockLevel: 4, cost: 35, mascotState: 'thinking' },
  { id: 'dance', name: 'Dans', emoji: '💃', unlockLevel: 5, cost: 40, mascotState: 'victory' },
  { id: 'surprise', name: 'Şaşır', emoji: '😲', unlockLevel: 6, cost: 45, mascotState: 'surprised' },
  { id: 'guide', name: 'Rehber', emoji: '🧭', unlockLevel: 7, cost: 50, mascotState: 'guiding' },
];

export const SHOP_BY_ACCESSORY: Record<string, { shopId: string; cost: number }> = {
  'star-hat': { shopId: 'acc-star-hat', cost: 70 },
  backpack: { shopId: 'acc-backpack', cost: 55 },
  'hero-cape': { shopId: 'acc-cape', cost: 150 },
  crown: { shopId: 'acc-crown', cost: 300 },
};

export interface CustomizeItemView {
  id: string;
  name: string;
  emoji: string;
  slot?: AccessorySlot;
  unlockLevel: number;
  cost: number;
  levelLocked: boolean;
  purchaseLocked: boolean;
  unlocked: boolean;
  shopId?: string;
  mascotState?: MascotState;
  /** Appearance color swatches */
  swatchColors?: string[];
  appearancePatch?: Record<string, string>;
}

export function getAccessoriesForSlot(slot: AccessorySlot, mascot: MascotType): MascotAccessory[] {
  return MASCOT_ACCESSORIES.filter((a) => a.slot === slot && (!a.mascots || a.mascots.includes(mascot)));
}

export function buildAppearanceItems(
  category: 'fur' | 'outfit' | 'eyes',
  mascot: MascotType,
): CustomizeItemView[] {
  if (category === 'fur') {
    return getFurPalettesForMascot(mascot).map((p) => ({
      id: p.id,
      name: p.name,
      emoji: '●',
      unlockLevel: 1,
      cost: 0,
      levelLocked: false,
      purchaseLocked: false,
      unlocked: true,
      swatchColors: [p.colors.furColor, p.colors.furColorDark, p.colors.bellyColor],
      appearancePatch: p.colors,
    }));
  }
  if (category === 'outfit') {
    return OUTFIT_PALETTES.map((p) => ({
      id: p.id,
      name: p.name,
      emoji: '●',
      unlockLevel: 1,
      cost: 0,
      levelLocked: false,
      purchaseLocked: false,
      unlocked: true,
      swatchColors: [p.colors.outfitColor, p.colors.outfitAccent],
      appearancePatch: p.colors,
    }));
  }
  return EYE_PALETTES.map((p) => ({
    id: p.id,
    name: p.name,
    emoji: '●',
    unlockLevel: 1,
    cost: 0,
    levelLocked: false,
    purchaseLocked: false,
    unlocked: true,
    swatchColors: [p.eyeColor],
    appearancePatch: { eyeColor: p.eyeColor },
  }));
}

export function buildAccessoryItems(
  slot: AccessorySlot,
  mascot: MascotType,
  level: number,
  ownsShopItem: (id: string) => boolean,
): CustomizeItemView[] {
  return getAccessoriesForSlot(slot, mascot).map((accessory) => {
    const shop = SHOP_BY_ACCESSORY[accessory.id];
    const levelOk = level >= accessory.unlockLevel;
    const purchased = shop ? ownsShopItem(shop.shopId) : true;
    const needsPurchase = !!shop && !purchased;
    const unlocked = levelOk && !needsPurchase;

    return {
      id: accessory.id,
      name: accessory.name,
      emoji: accessory.emoji,
      slot: accessory.slot,
      unlockLevel: accessory.unlockLevel,
      cost: shop?.cost ?? 0,
      levelLocked: !levelOk,
      purchaseLocked: levelOk && needsPurchase,
      unlocked,
      shopId: shop?.shopId,
    };
  });
}

export function buildEmoteItems(level: number, ownedEmotes: string[]): CustomizeItemView[] {
  return MASCOT_EMOTES.map((emote) => {
    const levelOk = level >= emote.unlockLevel;
    const purchased = emote.cost === 0 || ownedEmotes.includes(emote.id);
    const unlocked = levelOk && purchased;

    return {
      id: emote.id,
      name: emote.name,
      emoji: emote.emoji,
      unlockLevel: emote.unlockLevel,
      cost: emote.cost,
      levelLocked: !levelOk,
      purchaseLocked: levelOk && !purchased && emote.cost > 0,
      unlocked,
      mascotState: emote.mascotState,
    };
  });
}

export function getEmoteById(id: string): MascotEmoteItem | undefined {
  return MASCOT_EMOTES.find((e) => e.id === id);
}

export function isAppearanceCategory(tab: CustomizeCategory): tab is 'fur' | 'outfit' | 'eyes' {
  return tab === 'fur' || tab === 'outfit' || tab === 'eyes';
}
