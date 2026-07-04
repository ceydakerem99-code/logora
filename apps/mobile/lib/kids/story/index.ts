export * from './types';
export * from './chapters';
export * from './cutscenes';
export * from './dialogue';
export * from './lore';
export * from './replay';
export * from './ending';

/** Backward-compatible story export for existing screens */
import { STORY_META, STORY_CHAPTERS } from './chapters';

export const KIDS_STORY = {
  title: STORY_META.title,
  subtitle: STORY_META.subtitle,
  titleEn: STORY_META.titleEn,
  intro: STORY_META.prologue,
  keeperTitle: STORY_META.keeperTitle,
  chapters: STORY_CHAPTERS.map((c) => ({
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    worldId: c.worldId,
    goal: c.goal,
    problem: c.problem,
    crystalName: c.crystalName,
  })),
  mascotEntry: 'Merhaba! Birlikte kayıp ses kristallerini bulacağız!',
  mascotExit: 'Harika iş! Bir sonraki macerada görüşürüz!',
};

export type StoryChapterSummary = (typeof KIDS_STORY.chapters)[number];
