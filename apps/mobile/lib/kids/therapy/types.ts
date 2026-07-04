import type { AgeGroup } from '../ageConfig';
import type { GameId } from '../games';
import type { SpeechPrompt } from '../games';

export type TherapyDisorder =
  | 'articulation'
  | 'stuttering'
  | 'apraxia'
  | 'aphasia'
  | 'phonological'
  | 'dyslexia';

export type AdvancementOutcome = 'repeat' | 'continue_support' | 'advance';

export type VisualSupportLevel = 'high' | 'moderate' | 'minimal';

export type TherapySessionPhase =
  | 'warmup'
  | 'core'
  | 'minigame'
  | 'reinforcement'
  | 'reward'
  | 'summary';

export interface TherapyTask extends SpeechPrompt {
  id: string;
  stage: string;
  complexity: number;
  targetPhonemes?: string[];
  disorder: TherapyDisorder;
}

export interface SessionRoundRecord {
  taskId: string;
  expectedText: string;
  score: number;
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  retryCount: number;
  stars: number;
  phonemeAnalysis: Record<string, number>;
}

export interface TherapySessionRecord {
  id: string;
  gameId: GameId;
  disorder: TherapyDisorder;
  pathwayStage: string;
  therapyLevel: number;
  ageGroup: AgeGroup;
  rounds: SessionRoundRecord[];
  avgScore: number;
  avgPronunciation: number;
  avgFluency: number;
  avgRetries: number;
  advancement: AdvancementOutcome;
  durationSeconds: number;
  visualSupportLevel: VisualSupportLevel;
  timestamp: string;
}

export interface PhonemeStat {
  phoneme: string;
  attempts: number;
  totalAccuracy: number;
}

export interface TherapyProfile {
  disorder: TherapyDisorder;
  currentLevel: number;
  currentStageIndex: number;
  consecutiveHighScores: number;
  consecutiveLowScores: number;
  adaptiveSupportLevel: number;
  adaptiveComplexityModifier: number;
  recentTaskIds: string[];
  sessions: TherapySessionRecord[];
  phonemeStats: Record<string, PhonemeStat>;
}

export interface TherapySessionPlan {
  tasks: TherapyTask[];
  roundCount: number;
  maxRetries: number;
  visualSupport: VisualSupportLevel;
  pathwayStage: string;
  therapyLevel: number;
  showMouthGuide: boolean;
  showAnimatedPhoneme: boolean;
  mascotSupportBoost: boolean;
  sessionPhases: TherapySessionPhase[];
}

export interface TherapyReport {
  overallScore: number;
  sessionsCompleted: number;
  currentLevel: number;
  maxLevel: number;
  pathwayStage: string;
  pathwayStageLabel: string;
  disorder: TherapyDisorder;
  disorderLabel: string;
  strongestPhonemes: { phoneme: string; accuracy: number }[];
  weakestPhonemes: { phoneme: string; accuracy: number }[];
  fluencyTrend: number[];
  consistencyTrend: number[];
  retryPattern: number;
  weeklyScores: number[];
  advancementRate: number;
  lastSessionDate: string | null;
}

export const DEFAULT_THERAPY_PROFILE: TherapyProfile = {
  disorder: 'articulation',
  currentLevel: 1,
  currentStageIndex: 0,
  consecutiveHighScores: 0,
  consecutiveLowScores: 0,
  adaptiveSupportLevel: 0,
  adaptiveComplexityModifier: 0,
  recentTaskIds: [],
  sessions: [],
  phonemeStats: {},
};
