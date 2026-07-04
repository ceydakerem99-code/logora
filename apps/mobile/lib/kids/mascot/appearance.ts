import type { MascotType } from '@logora/shared/types/database';

export interface MascotAppearance {
  furColor: string;
  furColorDark: string;
  bellyColor: string;
  outfitColor: string;
  outfitAccent: string;
  eyeColor: string;
  noseColor: string;
  cheekColor: string;
}

type FurPalette = { id: string; name: string; colors: Pick<MascotAppearance, 'furColor' | 'furColorDark' | 'bellyColor'> };

export const FUR_PALETTES: FurPalette[] = [
  { id: 'cream', name: 'Krem', colors: { furColor: '#F5DEB3', furColorDark: '#D4A574', bellyColor: '#FFF8EE' } },
  { id: 'honey', name: 'Bal', colors: { furColor: '#E8B86D', furColorDark: '#C68B3C', bellyColor: '#FFF3D6' } },
  { id: 'cocoa', name: 'Kakao', colors: { furColor: '#8B6914', furColorDark: '#5C4510', bellyColor: '#D4B896' } },
  { id: 'snow', name: 'Kar', colors: { furColor: '#F8F8FF', furColorDark: '#D8D8E8', bellyColor: '#FFFFFF' } },
  { id: 'rose', name: 'Gül', colors: { furColor: '#FFB6C1', furColorDark: '#E8919A', bellyColor: '#FFE4EC' } },
  { id: 'mint', name: 'Nane', colors: { furColor: '#B8E6D0', furColorDark: '#7BC4A8', bellyColor: '#E8FFF4' } },
  { id: 'orange', name: 'Turuncu', colors: { furColor: '#E76F51', furColorDark: '#C4451A', bellyColor: '#FFF8EE' } },
  { id: 'panda', name: 'Panda', colors: { furColor: '#F8F8FF', furColorDark: '#1A1A2E', bellyColor: '#FFFFFF' } },
  { id: 'owl-brown', name: 'Kahve', colors: { furColor: '#A67C52', furColorDark: '#6B4423', bellyColor: '#F5E6C8' } },
];

/** Species-accurate fur options — prevents e.g. purple owl or pink panda */
export const FUR_PALETTES_BY_MASCOT: Record<MascotType, FurPalette[]> = {
  rabbit: FUR_PALETTES.filter((p) => ['cream', 'snow', 'rose'].includes(p.id)),
  lion: FUR_PALETTES.filter((p) => ['honey', 'cocoa'].includes(p.id)),
  panda: FUR_PALETTES.filter((p) => p.id === 'panda'),
  fox: FUR_PALETTES.filter((p) => ['orange', 'cocoa'].includes(p.id)),
  owl: FUR_PALETTES.filter((p) => p.id === 'owl-brown'),
};

export function getFurPalettesForMascot(mascot: MascotType): FurPalette[] {
  return FUR_PALETTES_BY_MASCOT[mascot] ?? FUR_PALETTES;
}

export const OUTFIT_PALETTES: { id: string; name: string; colors: Pick<MascotAppearance, 'outfitColor' | 'outfitAccent'> }[] = [
  { id: 'purple', name: 'Mor', colors: { outfitColor: '#7C6CF0', outfitAccent: '#FFD93D' } },
  { id: 'sky', name: 'Gökyüzü', colors: { outfitColor: '#38BDF8', outfitAccent: '#FFFFFF' } },
  { id: 'coral', name: 'Mercan', colors: { outfitColor: '#FB7185', outfitAccent: '#FFE066' } },
  { id: 'forest', name: 'Orman', colors: { outfitColor: '#34D399', outfitAccent: '#FBBF24' } },
  { id: 'sunset', name: 'Gün Batımı', colors: { outfitColor: '#F97316', outfitAccent: '#FDE68A' } },
  { id: 'night', name: 'Gece', colors: { outfitColor: '#475569', outfitAccent: '#A78BFA' } },
];

export const EYE_PALETTES: { id: string; name: string; eyeColor: string }[] = [
  { id: 'brown', name: 'Kahve', eyeColor: '#6B4423' },
  { id: 'amber', name: 'Kehribar', eyeColor: '#D97706' },
  { id: 'green', name: 'Yeşil', eyeColor: '#059669' },
  { id: 'blue', name: 'Mavi', eyeColor: '#2563EB' },
  { id: 'violet', name: 'Mor', eyeColor: '#7C3AED' },
  { id: 'black', name: 'Siyah', eyeColor: '#1E293B' },
];

export const DEFAULT_APPEARANCE_BY_MASCOT: Record<MascotType, MascotAppearance> = {
  rabbit: {
    furColor: '#F5DEB3',
    furColorDark: '#D4A574',
    bellyColor: '#FFF8EE',
    outfitColor: '#7C6CF0',
    outfitAccent: '#FFD93D',
    eyeColor: '#6B4423',
    noseColor: '#FFB5A7',
    cheekColor: '#FFB5A7',
  },
  lion: {
    furColor: '#E8B86D',
    furColorDark: '#C68B3C',
    bellyColor: '#FFF3D6',
    outfitColor: '#F97316',
    outfitAccent: '#FDE68A',
    eyeColor: '#6B4423',
    noseColor: '#D97706',
    cheekColor: '#FDBA74',
  },
  panda: {
    furColor: '#F8F8FF',
    furColorDark: '#2D3748',
    bellyColor: '#FFFFFF',
    outfitColor: '#34D399',
    outfitAccent: '#FFFFFF',
    eyeColor: '#1E293B',
    noseColor: '#374151',
    cheekColor: '#FECDD3',
  },
  fox: {
    furColor: '#E76F51',
    furColorDark: '#C4451A',
    bellyColor: '#FFF8EE',
    outfitColor: '#38BDF8',
    outfitAccent: '#FFFFFF',
    eyeColor: '#059669',
    noseColor: '#1E293B',
    cheekColor: '#FCA5A5',
  },
  owl: {
    furColor: '#A67C52',
    furColorDark: '#6B4423',
    bellyColor: '#F5E6C8',
    outfitColor: '#475569',
    outfitAccent: '#FBBF24',
    eyeColor: '#D97706',
    noseColor: '#F59E0B',
    cheekColor: '#E8D5B7',
  },
};

export function getDefaultAppearance(mascot: MascotType): MascotAppearance {
  return { ...DEFAULT_APPEARANCE_BY_MASCOT[mascot] };
}

export function mergeAppearance(
  mascot: MascotType,
  partial?: Partial<MascotAppearance> | null,
): MascotAppearance {
  return { ...getDefaultAppearance(mascot), ...partial };
}
