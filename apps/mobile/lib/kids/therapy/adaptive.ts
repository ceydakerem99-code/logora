import type { AgeGroup } from '../ageConfig';
import type { TherapyProfile, VisualSupportLevel } from './types';
import { AGE_THERAPY_RULES } from './ageRules';

export interface AdaptiveSettings {
  supportLevel: number;
  complexityModifier: number;
  visualSupport: VisualSupportLevel;
  maxRetriesBonus: number;
  shortenSession: boolean;
  mascotSupportBoost: boolean;
  reduceHints: boolean;
}

const STRUGGLE_THRESHOLD = 2;
const SUCCESS_THRESHOLD = 3;

export function computeAdaptiveSettings(
  profile: TherapyProfile,
  ageGroup: AgeGroup,
): AdaptiveSettings {
  const rules = AGE_THERAPY_RULES[ageGroup];
  let supportLevel = profile.adaptiveSupportLevel;
  let complexityModifier = profile.adaptiveComplexityModifier;
  let visualSupport = rules.visualSupportDefault;
  let maxRetriesBonus = 0;
  let shortenSession = false;
  let mascotSupportBoost = false;
  let reduceHints = false;

  if (profile.consecutiveLowScores >= STRUGGLE_THRESHOLD) {
    supportLevel = Math.min(2, supportLevel + 1);
    complexityModifier = Math.max(-1, complexityModifier - 1);
    visualSupport = 'high';
    maxRetriesBonus = 1;
    shortenSession = true;
    mascotSupportBoost = true;
  }

  if (profile.consecutiveHighScores >= SUCCESS_THRESHOLD) {
    supportLevel = Math.max(0, supportLevel - 1);
    complexityModifier = Math.min(1, complexityModifier + 1);
    if (ageGroup === '9-12') visualSupport = 'minimal';
    else if (ageGroup === '6-8') visualSupport = 'moderate';
    reduceHints = true;
  }

  return {
    supportLevel,
    complexityModifier,
    visualSupport,
    maxRetriesBonus,
    shortenSession,
    mascotSupportBoost,
    reduceHints,
  };
}

export function applyAdaptiveAfterSession(
  profile: TherapyProfile,
  avgScore: number,
): Pick<TherapyProfile, 'adaptiveSupportLevel' | 'adaptiveComplexityModifier' | 'consecutiveHighScores' | 'consecutiveLowScores'> {
  let { consecutiveHighScores, consecutiveLowScores, adaptiveSupportLevel, adaptiveComplexityModifier } = profile;

  if (avgScore >= 80) {
    consecutiveHighScores += 1;
    consecutiveLowScores = 0;
    if (consecutiveHighScores >= SUCCESS_THRESHOLD) {
      adaptiveSupportLevel = Math.max(0, adaptiveSupportLevel - 1);
      adaptiveComplexityModifier = Math.min(1, adaptiveComplexityModifier + 1);
    }
  } else if (avgScore < 60) {
    consecutiveLowScores += 1;
    consecutiveHighScores = 0;
    if (consecutiveLowScores >= STRUGGLE_THRESHOLD) {
      adaptiveSupportLevel = Math.min(2, adaptiveSupportLevel + 1);
      adaptiveComplexityModifier = Math.max(-1, adaptiveComplexityModifier - 1);
    }
  } else {
    consecutiveHighScores = 0;
    consecutiveLowScores = 0;
  }

  return { adaptiveSupportLevel, adaptiveComplexityModifier, consecutiveHighScores, consecutiveLowScores };
}
