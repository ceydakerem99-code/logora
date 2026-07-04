import type { DisorderType, ExerciseType } from '@logora/shared/types/database';

export type AdultDisorder = DisorderType;

export type AdultGoal =
  | 'pronunciation'
  | 'fluency'
  | 'speed'
  | 'confidence'
  | 'reading'
  | 'public_speaking';

export type AdultThemeMode = 'light' | 'dark';

export type ChallengeType = '7_day' | '14_day' | '30_day' | 'custom';

export type { SimulationScenario, SimulationDifficulty } from './simulation/types';

export type PublicSpeakingMode =
  | 'presentation'
  | 'speech_practice'
  | 'social_interaction'
  | 'confidence_building';

export type RelaxationMode = 'breathing' | 'pacing' | 'calm_speech' | 'relaxation';

export interface AssessmentResult {
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  rhythmScore: number;
  confidenceScore: number;
  overallScore: number;
  phonemeAnalysis: Record<string, number>;
  transcript: string;
  timestamp: string;
}

export interface AdultProfile {
  disorders: AdultDisorder[];
  goals: AdultGoal[];
  assessment: AssessmentResult | null;
  preferredSessionMinutes: number;
  theme: AdultThemeMode;
  onboardedAt: string | null;
}

export interface DailyPlanItem {
  id: string;
  exerciseType: ExerciseType | 'simulation' | 'public_speaking' | 'relaxation';
  title: string;
  description: string;
  estimatedMinutes: number;
  exerciseId?: string;
  scenarioId?: SimulationScenario;
  speakingMode?: PublicSpeakingMode;
  relaxationMode?: RelaxationMode;
  completed: boolean;
}

export interface AdultDailyPlan {
  date: string;
  items: DailyPlanItem[];
  totalMinutes: number;
  focusArea: string;
}

export interface AdultSessionRecord {
  id: string;
  exerciseType: string;
  title: string;
  durationSeconds: number;
  overallScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  phonemeAnalysis: Record<string, number>;
  transcript: string;
  timestamp: string;
}

export interface AdultAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface AdultChallenge {
  id: string;
  type: ChallengeType;
  title: string;
  description: string;
  targetDays: number;
  progressDays: number;
  startDate: string;
  endDate: string;
  active: boolean;
  completed: boolean;
}

export interface AdultStats {
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: string | null;
  weeklySessionCount: number;
  monthlySessionCount: number;
  totalSpeakingMinutes: number;
  completedLevelIds: string[];
  failedLevelIds: string[];
  levelMastery: Record<string, number>;
}

export const DEFAULT_ADULT_PROFILE: AdultProfile = {
  disorders: ['articulation'],
  goals: ['pronunciation'],
  assessment: null,
  preferredSessionMinutes: 20,
  theme: 'light',
  onboardedAt: null,
};

export const DEFAULT_ADULT_STATS: AdultStats = {
  totalSessions: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastSessionDate: null,
  weeklySessionCount: 0,
  monthlySessionCount: 0,
  totalSpeakingMinutes: 0,
  completedLevelIds: [],
  failedLevelIds: [],
  levelMastery: {},
};
