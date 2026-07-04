import type { WorldId } from '../worlds';
import type { MascotType } from '@logora/shared/types/database';

export type CutsceneType = 'intro' | 'crystal_recovery' | 'boss_intro' | 'boss_victory' | 'finale';

export type StorySideQuestTheme =
  | 'rescue_letters'
  | 'recover_words'
  | 'sound_cave'
  | 'help_creature';

export interface StoryCutsceneSlide {
  emoji: string;
  text: string;
  /** Optional mascot line overlay */
  mascotLine?: string;
}

export interface StoryCutscene {
  id: string;
  type: CutsceneType;
  worldId?: WorldId;
  title: string;
  slides: StoryCutsceneSlide[];
}

export interface StoryBoss {
  id: string;
  name: string;
  emoji: string;
  title: string;
  personality: string;
  introLine: string;
  hintLine: string;
  victoryLine: string;
  isProtector: boolean;
}

export interface StoryChapter {
  id: number;
  worldId: WorldId;
  title: string;
  subtitle: string;
  problem: string;
  goal: string;
  crystalName: string;
  crystalEmoji: string;
  crystalId: string;
  therapyFocus: string;
  boss: StoryBoss;
  sideQuestThemes: StorySideQuestTheme[];
  introCutsceneId: string;
  recoveryCutsceneId: string;
  bossIntroCutsceneId: string;
  bossVictoryCutsceneId: string;
}

export interface HiddenLore {
  id: string;
  worldId: WorldId;
  title: string;
  emoji: string;
  content: string;
  unlockHint: string;
}

export interface StoryDialogueContext {
  mascot: MascotType;
  worldId?: WorldId;
  event: 'intro' | 'explore' | 'mistake' | 'success' | 'boss' | 'crystal' | 'finale' | 'replay';
  childName?: string;
}

export interface ReplayReward {
  coins: number;
  xp: number;
  label: string;
}

export interface StoryFinale {
  title: string;
  subtitle: string;
  slides: StoryCutsceneSlide[];
  rewards: {
    badgeId: string;
    chestId: string;
    accessoryId: string;
    coins: number;
    xp: number;
  };
}
