import type { Exercise } from '@logora/shared/types/database';
import type {
  AdultDailyPlan,
  AdultDisorder,
  AdultGoal,
  AdultProfile,
  AdultSessionRecord,
  DailyPlanItem,
} from './types';
import { getDisorderLabel, getGoalLabel } from './goals';

const EXERCISE_TYPE_LABELS: Record<string, string> = {
  letter_repetition: 'Harf Tekrarı',
  syllable_repetition: 'Hece Tekrarı',
  word_repetition: 'Kelime Tekrarı',
  sentence_repetition: 'Cümle Tekrarı',
  story_reading: 'Paragraf Okuma',
  breathing: 'Nefes Egzersizi',
  pacing: 'Tempo Çalışması',
  rhythm_speaking: 'Ritim Egzersizi',
  naming: 'İsimlendirme',
  word_finding: 'Kelime Bulma',
  sentence_completion: 'Cümle Tamamlama',
};

function getSessionDuration(profile: AdultProfile, recentSessions: AdultSessionRecord[]): number {
  const base = profile.preferredSessionMinutes;
  if (recentSessions.length < 3) return Math.min(40, base + 5);

  const avgScore = recentSessions.slice(0, 5).reduce((s, r) => s + r.overallScore, 0) / Math.min(5, recentSessions.length);
  if (avgScore >= 80) return Math.min(40, base + 10);
  if (avgScore < 55) return Math.max(10, base - 5);
  return base;
}

function pickExerciseForGoal(
  goal: AdultGoal,
  exercises: Exercise[],
  completedToday: Set<string>,
): Exercise | null {
  const typeMap: Record<AdultGoal, string[]> = {
    pronunciation: ['letter_repetition', 'syllable_repetition', 'word_repetition'],
    fluency: ['sentence_repetition', 'pacing', 'rhythm_speaking'],
    speed: ['pacing', 'rhythm_speaking', 'sentence_repetition'],
    confidence: ['sentence_repetition', 'story_reading'],
    reading: ['story_reading', 'sentence_repetition'],
    public_speaking: ['story_reading', 'sentence_repetition'],
  };

  const types = typeMap[goal] ?? ['word_repetition'];
  const match = exercises.find((e) => types.includes(e.type) && !completedToday.has(e.id));
  return match ?? exercises.find((e) => types.includes(e.type)) ?? exercises[0] ?? null;
}

export function generateDailyPlan(params: {
  profile: AdultProfile;
  exercises: Exercise[];
  recentSessions: AdultSessionRecord[];
  completedItemIds?: string[];
}): AdultDailyPlan {
  const { profile, exercises, recentSessions } = params;
  const completedToday = new Set(params.completedItemIds ?? []);
  const today = new Date().toISOString().slice(0, 10);
  const primaryDisorder = profile.disorders[0] ?? 'articulation';
  const primaryGoal = profile.goals[0] ?? 'pronunciation';
  const sessionMinutes = getSessionDuration(profile, recentSessions);
  const items: DailyPlanItem[] = [];

  items.push({
    id: 'warmup-breathing',
    exerciseType: 'breathing',
    title: 'Isınma: Nefes Kontrolü',
    description: '3 dakikalık diyafram nefesi',
    estimatedMinutes: 3,
    relaxationMode: 'breathing',
    completed: completedToday.has('warmup-breathing'),
  });

  const coreExercise = pickExerciseForGoal(primaryGoal, exercises, completedToday);
  if (coreExercise) {
    items.push({
      id: `core-${coreExercise.id}`,
      exerciseType: coreExercise.type,
      title: coreExercise.title,
      description: coreExercise.description ?? EXERCISE_TYPE_LABELS[coreExercise.type] ?? 'Ana egzersiz',
      estimatedMinutes: Math.max(5, Math.round(sessionMinutes * 0.5)),
      exerciseId: coreExercise.id,
      completed: completedToday.has(`core-${coreExercise.id}`),
    });
  }

  if (profile.goals.includes('fluency') || primaryDisorder === 'stuttering') {
    items.push({
      id: 'pacing-task',
      exerciseType: 'pacing',
      title: 'Tempo ve Duraklama',
      description: 'Konuşma hızını düzenleyin',
      estimatedMinutes: 5,
      relaxationMode: 'pacing',
      completed: completedToday.has('pacing-task'),
    });
  }

  if (profile.goals.includes('public_speaking') || profile.goals.includes('confidence')) {
    items.push({
      id: 'speaking-practice',
      exerciseType: 'public_speaking',
      title: 'Konuşma Pratiği',
      description: 'Sunum veya sosyal konuşma simülasyonu',
      estimatedMinutes: 8,
      speakingMode: profile.goals.includes('public_speaking') ? 'presentation' : 'confidence_building',
      completed: completedToday.has('speaking-practice'),
    });
  }

  items.push({
    id: 'life-simulation',
    exerciseType: 'simulation',
    title: 'Gerçek Hayat Simülasyonu',
    description: 'Telefon görüşmesi veya günlük diyalog pratiği',
    estimatedMinutes: 6,
    scenarioId: profile.goals.includes('public_speaking') ? 'presentation' : 'phone_call',
    completed: completedToday.has('life-simulation'),
  });

  if (profile.goals.includes('reading') || primaryDisorder === 'dyslexia') {
    const reading = exercises.find((e) => e.type === 'story_reading');
    if (reading) {
      items.push({
        id: `reading-${reading.id}`,
        exerciseType: 'story_reading',
        title: 'Okuma Akıcılığı',
        description: 'Paragraf okuma egzersizi',
        estimatedMinutes: 7,
        exerciseId: reading.id,
        completed: completedToday.has(`reading-${reading.id}`),
      });
    }
  }

  items.push({
    id: 'voice-test',
    exerciseType: 'word_repetition',
    title: 'Ses Testi',
    description: 'Telaffuz ve akıcılık ölçümü',
    estimatedMinutes: 4,
    completed: completedToday.has('voice-test'),
  });

  const totalMinutes = items.reduce((s, i) => s + i.estimatedMinutes, 0);

  return {
    date: today,
    items,
    totalMinutes: Math.min(40, Math.max(10, totalMinutes)),
    focusArea: `${getDisorderLabel(primaryDisorder)} · ${getGoalLabel(primaryGoal)}`,
  };
}

export function getAdaptiveSessionPhases(planItem: DailyPlanItem): string[] {
  if (planItem.relaxationMode === 'breathing') {
    return ['warmup', 'exercise', 'summary'];
  }
  if (planItem.exerciseType === 'public_speaking' || planItem.exerciseType === 'simulation') {
    return ['warmup', 'exercise', 'voice_test', 'summary'];
  }
  return ['warmup', 'exercise', 'voice_test', 'summary'];
}
