import type { AgeGroup } from '../ageConfig';
import type { VisualSupportLevel } from './types';

export interface AgeTherapyRules {
  maxSessionMinutes: number;
  maxRetries: number;
  maxDifficultyLevel: number;
  minDifficultyLevel: number;
  visualSupportDefault: VisualSupportLevel;
  sessionRoundRange: [number, number];
  showMouthGuide: boolean;
  showAnimatedPhoneme: boolean;
  largeVisualSupport: boolean;
  simpleRewardsOnly: boolean;
  focusAreas: string[];
  speechTargets: string[];
}

export const AGE_THERAPY_RULES: Record<AgeGroup, AgeTherapyRules> = {
  '3-5': {
    maxSessionMinutes: 2,
    maxRetries: 3,
    maxDifficultyLevel: 10,
    minDifficultyLevel: 1,
    visualSupportDefault: 'high',
    sessionRoundRange: [2, 3],
    showMouthGuide: true,
    showAnimatedPhoneme: true,
    largeVisualSupport: true,
    simpleRewardsOnly: true,
    focusAreas: ['sound awareness', 'simple phonemes', 'imitation', 'short attention'],
    speechTargets: ['letters', 'simple syllables', 'basic words'],
  },
  '6-8': {
    maxSessionMinutes: 4,
    maxRetries: 4,
    maxDifficultyLevel: 20,
    minDifficultyLevel: 1,
    visualSupportDefault: 'moderate',
    sessionRoundRange: [3, 4],
    showMouthGuide: true,
    showAnimatedPhoneme: false,
    largeVisualSupport: false,
    simpleRewardsOnly: false,
    focusAreas: ['word combinations', 'simple sentences', 'rhythm', 'memory'],
    speechTargets: ['words', 'short sentences', 'pacing'],
  },
  '9-12': {
    maxSessionMinutes: 6,
    maxRetries: 5,
    maxDifficultyLevel: 30,
    minDifficultyLevel: 1,
    visualSupportDefault: 'minimal',
    sessionRoundRange: [4, 5],
    showMouthGuide: false,
    showAnimatedPhoneme: false,
    largeVisualSupport: false,
    simpleRewardsOnly: false,
    focusAreas: ['fluency', 'storytelling', 'advanced articulation', 'reading', 'sequencing'],
    speechTargets: ['long sentences', 'stories', 'rhythm control', 'advanced words'],
  },
};

export function getMaxTherapyLevel(ageGroup: AgeGroup): number {
  return AGE_THERAPY_RULES[ageGroup].maxDifficultyLevel;
}

export function getSessionRoundCountForAge(availableTasks: number, ageGroup: AgeGroup): number {
  const [min, max] = AGE_THERAPY_RULES[ageGroup].sessionRoundRange;
  return Math.min(Math.max(min, availableTasks), max);
}

export function levelToStageProgress(level: number, ageGroup: AgeGroup): number {
  const max = AGE_THERAPY_RULES[ageGroup].maxDifficultyLevel;
  return Math.min(100, Math.round((level / max) * 100));
}
