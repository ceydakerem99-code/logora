import type { AdultGoal } from '../types';

export type SimulationScenario =
  | 'job_interview'
  | 'ordering_food'
  | 'phone_call'
  | 'meeting_intro'
  | 'presentation'
  | 'customer_service'
  | 'doctor_appointment'
  | 'asking_directions'
  | 'hotel_checkin'
  | 'public_speech';

export type SimulationDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type SimulationPhase = 'setup' | 'conversation' | 'summary';

export interface SimulationTurnMetrics {
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  overallScore: number;
  pauseCount: number;
  hesitationCount: number;
  fillerWordCount: number;
  wordsPerMinute: number;
  confidenceScore: number;
  weakestWord?: string;
  strongestMoment?: string;
  weakestMoment?: string;
}

export interface SimulationTurn {
  id: string;
  role: 'ai' | 'user';
  text: string;
  timestamp: string;
  audioUri?: string | null;
  metrics?: SimulationTurnMetrics;
  transcript?: string;
}

export interface SimulationSessionSummary {
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  overallScore: number;
  confidenceScore: number;
  hesitationCount: number;
  fillerWordCount: number;
  pauseCount: number;
  wordsPerMinute: number;
  turnsCompleted: number;
  strongestMoment: string;
  weakestMoment: string;
  highlights: string[];
  improvements: string[];
}

export interface SimulationSession {
  id: string;
  scenarioId: SimulationScenario;
  difficulty: SimulationDifficulty;
  phase: SimulationPhase;
  turns: SimulationTurn[];
  startedAt: string;
  endedAt?: string;
  summary?: SimulationSessionSummary;
  maxTurns: number;
}

export interface SimulationPersonalization {
  goals: AdultGoal[];
  weakPhonemes: string[];
  weakCategories: string[];
}

export interface StoredSimulationSession {
  id: string;
  scenarioId: SimulationScenario;
  difficulty: SimulationDifficulty;
  title: string;
  summary: SimulationSessionSummary;
  timestamp: string;
}

export const SIMULATION_DIFFICULTY_CONFIG: Record<SimulationDifficulty, {
  label: string;
  maxTurns: number;
  ttsRate: number;
  description: string;
}> = {
  easy: { label: 'Kolay', maxTurns: 4, ttsRate: 0.82, description: 'Yavaş tempo · basit sorular' },
  medium: { label: 'Orta', maxTurns: 5, ttsRate: 0.95, description: 'Normal hız · gerçekçi akış' },
  hard: { label: 'Zor', maxTurns: 6, ttsRate: 1.02, description: 'Karmaşık takip soruları' },
  expert: { label: 'Uzman', maxTurns: 8, ttsRate: 1.08, description: 'Yüksek baskı · gerçek hayat' },
};
