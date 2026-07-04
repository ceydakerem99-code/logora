import type { AgeGroup } from '../ageConfig';
import type { GameId } from '../games';
import type { TherapyDisorder, TherapyProfile, TherapySessionPlan, TherapyTask } from './types';
import { AGE_THERAPY_RULES, getSessionRoundCountForAge } from './ageRules';
import { getStageForLevel, getStageIndexForLevel } from './pathways';
import { computeAdaptiveSettings } from './adaptive';
import { TASK_POOLS, selectRotatedTasks } from './taskPools';

export function buildTherapySession(
  profile: TherapyProfile,
  ageGroup: AgeGroup,
  gameId: GameId,
): TherapySessionPlan {
  const rules = AGE_THERAPY_RULES[ageGroup];
  const adaptive = computeAdaptiveSettings(profile, ageGroup);
  const stage = getStageForLevel(profile.disorder, profile.currentLevel);
  const stageIndex = getStageIndexForLevel(profile.disorder, profile.currentLevel);

  const pool = TASK_POOLS[profile.disorder]?.[stage.id]?.[ageGroup] ?? [];
  const complexityTarget = stage.complexityBase + profile.currentLevel + adaptive.complexityModifier;

  const filtered = pool.filter((t) => {
    const diff = Math.abs(t.complexity - complexityTarget);
    return diff <= 3;
  });

  const source = filtered.length >= 2 ? filtered : pool;
  const tasks = selectRotatedTasks(source, profile.recentTaskIds, gameId);

  let roundCount = getSessionRoundCountForAge(tasks.length, ageGroup);
  if (adaptive.shortenSession) {
    roundCount = Math.max(2, roundCount - 1);
  }

  const maxRetries = rules.maxRetries + adaptive.maxRetriesBonus;

  return {
    tasks: tasks.slice(0, roundCount),
    roundCount,
    maxRetries,
    visualSupport: adaptive.visualSupport,
    pathwayStage: stage.id,
    therapyLevel: profile.currentLevel,
    showMouthGuide: rules.showMouthGuide || adaptive.visualSupport === 'high',
    showAnimatedPhoneme: rules.showAnimatedPhoneme || adaptive.visualSupport === 'high',
    mascotSupportBoost: adaptive.mascotSupportBoost,
    sessionPhases: ['warmup', 'core', 'minigame', 'reinforcement', 'reward', 'summary'],
  };
}

export function tasksToSpeechPrompts(tasks: TherapyTask[]) {
  return tasks.map(({ expectedText, displayText, hint, examplePronunciation }) => ({
    expectedText,
    displayText,
    hint,
    examplePronunciation,
  }));
}

export function extractTargetPhoneme(task: TherapyTask): string | null {
  if (task.targetPhonemes?.length) return task.targetPhonemes[0];
  const match = task.expectedText.match(/[bcçdfgğhjklmnprsştvyz]/i);
  return match ? match[0].toLowerCase() : null;
}

export const SESSION_PHASE_LABELS: Record<string, string> = {
  warmup: 'Isınma',
  core: 'Konuşma Görevleri',
  minigame: 'Mini Oyun',
  reinforcement: 'Pekiştirme',
  reward: 'Ödül',
  summary: 'İlerleme Özeti',
};
