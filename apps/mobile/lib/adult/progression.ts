import type { AdultGoal } from './types';
import type { ContentCategory, ContentExercise } from './content/types';
import { getExercisesForLevel } from './content/registry';
import { pickBestExercises } from './content/utils';

export type LevelStatus = 'locked' | 'available' | 'in_progress' | 'mastered' | 'failed';

export interface AdultLevel {
  id: string;
  unitId: string;
  courseId: string;
  title: string;
  exerciseCount: number;
  status: LevelStatus;
  masteryScore: number;
  order: number;
  category: ContentCategory;
  difficulty: 1 | 2 | 3 | 4;
}

export interface AdultUnit {
  id: string;
  courseId: string;
  title: string;
  levels: AdultLevel[];
}

export interface AdultCourse {
  id: string;
  title: string;
  goal: AdultGoal;
  units: AdultUnit[];
}

const UNIT_TITLES = ['Temel', 'Gelişim', 'İleri', 'Uzmanlık'];

const GOAL_PRIMARY_CATEGORY: Record<AdultGoal, ContentCategory> = {
  pronunciation: 'articulation',
  fluency: 'fluency',
  speed: 'speed',
  confidence: 'confidence',
  reading: 'reading',
  public_speaking: 'public_speaking',
};

const UNIT_CATEGORY_ROTATION: ContentCategory[] = [
  'articulation', 'fluency', 'reading', 'stuttering', 'confidence',
  'public_speaking', 'breathing', 'rhythm', 'speed', 'phoneme',
];

function levelDifficulty(unitIndex: number, levelIndex: number): 1 | 2 | 3 | 4 {
  const raw = unitIndex + Math.floor(levelIndex / 2);
  return (Math.min(4, Math.max(1, raw)) as 1 | 2 | 3 | 4);
}

function buildLevels(courseId: string, unitId: string, unitIndex: number, goal: AdultGoal): AdultLevel[] {
  const primary = GOAL_PRIMARY_CATEGORY[goal];
  return Array.from({ length: 5 }, (_, i) => {
    const category = i % 2 === 0
      ? primary
      : UNIT_CATEGORY_ROTATION[(unitIndex * 5 + i) % UNIT_CATEGORY_ROTATION.length];
    return {
      id: `${courseId}-${unitId}-L${i + 1}`,
      unitId,
      courseId,
      title: `Seviye ${unitIndex * 5 + i + 1}`,
      exerciseCount: 8 + i * 2,
      status: unitIndex === 0 && i === 0 ? 'available' : 'locked',
      masteryScore: 0,
      order: unitIndex * 5 + i,
      category,
      difficulty: levelDifficulty(unitIndex, i),
    };
  });
}

export function buildAdultCourses(goals: AdultGoal[]): AdultCourse[] {
  const activeGoals = goals.length ? goals : (['pronunciation'] as AdultGoal[]);
  return activeGoals.map((goal) => ({
    id: `course-${goal}`,
    title: goalLabel(goal),
    goal,
    units: UNIT_TITLES.map((title, ui) => ({
      id: `unit-${goal}-${ui}`,
      courseId: `course-${goal}`,
      title,
      levels: buildLevels(`course-${goal}`, `unit-${goal}-${ui}`, ui, goal),
    })),
  }));
}

function goalLabel(goal: AdultGoal): string {
  const map: Record<AdultGoal, string> = {
    pronunciation: 'Telaffuz Kursu',
    fluency: 'Akıcılık Kursu',
    speed: 'Tempo Kursu',
    confidence: 'Özgüven Kursu',
    reading: 'Okuma Kursu',
    public_speaking: 'Konuşma Kursu',
  };
  return map[goal];
}

export function applyProgressToCourses(
  courses: AdultCourse[],
  completedLevelIds: string[],
  failedLevelIds: string[],
  masteryByLevel: Record<string, number>,
): AdultCourse[] {
  const completed = new Set(completedLevelIds);
  const failed = new Set(failedLevelIds);

  return courses.map((course) => ({
    ...course,
    units: course.units.map((unit) => ({
      ...unit,
      levels: unit.levels.map((level) => {
        let status: LevelStatus = level.status;
        if (completed.has(level.id)) status = 'mastered';
        else if (failed.has(level.id)) status = 'failed';
        else if (status === 'locked') {
          const prev = unit.levels.find((l) => l.order === level.order - 1);
          if (!prev || completed.has(prev.id)) status = 'available';
        }
        return {
          ...level,
          status,
          masteryScore: masteryByLevel[level.id] ?? level.masteryScore,
        };
      }),
    })),
  }));
}

export function getLevelExercises(
  level: AdultLevel,
  opts?: { excludeIds?: Set<string>; weakPhonemes?: Set<string> },
): ContentExercise[] {
  const pool = getExercisesForLevel({
    category: level.category,
    difficulty: level.difficulty,
    count: level.exerciseCount * 4,
    excludeIds: opts?.excludeIds,
    seed: level.id,
  });

  if (opts?.weakPhonemes?.size) {
    const focused = pool.filter((ex) => ex.phonemeFocus && opts.weakPhonemes!.has(ex.phonemeFocus));
    if (focused.length >= level.exerciseCount) {
      return pickBestExercises(focused, level.exerciseCount, {
        completed: opts.excludeIds ?? new Set(),
        recent: new Set(),
        failed: new Set(),
        weakPhonemes: opts.weakPhonemes,
        weakCategories: new Set([level.category]),
      });
    }
  }

  return pool.slice(0, level.exerciseCount);
}

export function masteryColor(score: number): string {
  if (score >= 85) return '#10B981';
  if (score >= 70) return '#F59E0B';
  if (score >= 50) return '#EF4444';
  return '#94A3B8';
}
