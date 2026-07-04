import type { MascotType } from '@logora/shared/types/database';
import type { WorldId } from '../worlds';

export type MascotState =
  | 'idle'
  | 'happy'
  | 'celebrate'
  | 'retry'
  | 'thinking'
  | 'guiding'
  | 'surprised'
  | 'sad'
  | 'victory';

export type MascotEvent =
  | 'greeting'
  | 'return'
  | 'goodbye'
  | 'task_intro'
  | 'success'
  | 'retry'
  | 'thinking'
  | 'world_enter'
  | 'celebrate'
  | 'victory';

export type AccessorySlot = 'hat' | 'glasses' | 'cape' | 'backpack' | 'crown';

export interface MascotAccessory {
  id: string;
  name: string;
  emoji: string;
  slot: AccessorySlot;
  unlockLevel: number;
  /** Mascots that can wear this; empty = all */
  mascots?: MascotType[];
}

export interface MascotPersonality {
  id: MascotType;
  emoji: string;
  bgColor: string;
  accentColor: string;
  traits: string[];
  speechRate: number;
  animationSpeed: number;
  /** Bounce amplitude multiplier */
  bounceIntensity: number;
  description: string;
  /** Default unlock — panda only at start */
  starterUnlocked: boolean;
  unlockLevel: number;
}

export interface MascotLevelReward {
  level: number;
  type: 'accessory' | 'emote' | 'animation' | 'mascot_unlock';
  rewardId: string;
  label: string;
}

export interface MascotReactionContext {
  mascot: MascotType;
  event: MascotEvent;
  worldId?: WorldId;
  childName?: string;
  taskHint?: string;
  exampleText?: string;
  seed?: number;
}

export interface EquippedAccessories {
  hat?: string;
  glasses?: string;
  cape?: string;
  backpack?: string;
  crown?: string;
}
