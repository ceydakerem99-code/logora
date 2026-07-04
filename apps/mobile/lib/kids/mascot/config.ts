import type { MascotPersonality } from './types';

export const MASCOT_PERSONALITIES: Record<string, MascotPersonality> = {
  lion: {
    id: 'lion',
    emoji: '🦁',
    bgColor: '#FFF4D6',
    accentColor: '#F59E0B',
    traits: ['brave', 'friendly', 'encouraging', 'leader'],
    speechRate: 0.88,
    animationSpeed: 1.0,
    bounceIntensity: 1.0,
    description: 'Logora maskotu — cesur ve destekleyici rehber.',
    starterUnlocked: true,
    unlockLevel: 1,
  },
  panda: {
    id: 'panda',
    emoji: '🐼',
    bgColor: '#E8F5E9',
    accentColor: '#2D6A4F',
    traits: ['calm', 'kind', 'patient', 'protective'],
    speechRate: 0.78,
    animationSpeed: 0.85,
    bounceIntensity: 0.6,
    description: 'Sakin ve koruyucu — endişeli çocuklar için ideal.',
    starterUnlocked: false,
    unlockLevel: 1,
  },
  fox: {
    id: 'fox',
    emoji: '🦊',
    bgColor: '#FFF3E0',
    accentColor: '#E76F51',
    traits: ['energetic', 'playful', 'brave', 'fast-thinking'],
    speechRate: 0.95,
    animationSpeed: 1.35,
    bounceIntensity: 1.4,
    description: 'Enerjik ve cesur — harekete geçirir!',
    starterUnlocked: false,
    unlockLevel: 3,
  },
  owl: {
    id: 'owl',
    emoji: '🦉',
    bgColor: '#EDE7F6',
    accentColor: '#6C5CE7',
    traits: ['smart', 'wise', 'curious', 'strategic'],
    speechRate: 0.82,
    animationSpeed: 0.9,
    bounceIntensity: 0.5,
    description: 'Bilge ve meraklı — ipuçları verir, öğretir.',
    starterUnlocked: false,
    unlockLevel: 5,
  },
  rabbit: {
    id: 'rabbit',
    emoji: '🐰',
    bgColor: '#FCE4EC',
    accentColor: '#FD79A8',
    traits: ['cheerful', 'hyperactive', 'funny', 'expressive'],
    speechRate: 1.05,
    animationSpeed: 1.5,
    bounceIntensity: 1.6,
    description: 'Neşeli ve komik — yüksek enerji motivasyonu!',
    starterUnlocked: false,
    unlockLevel: 7,
  },
};

export const MASCOT_IDS = Object.keys(MASCOT_PERSONALITIES) as Array<keyof typeof MASCOT_PERSONALITIES>;

export function getMascotPersonality(id: string): MascotPersonality {
  return MASCOT_PERSONALITIES[id] ?? MASCOT_PERSONALITIES.lion;
}

/** Expression overlay per animation state */
export const MASCOT_EXPRESSIONS: Record<string, string> = {
  idle: '',
  happy: '😊',
  celebrate: '🎉',
  retry: '💪',
  thinking: '🤔',
  guiding: '👉',
  surprised: '😮',
  sad: '🥺',
  victory: '🏆',
};
