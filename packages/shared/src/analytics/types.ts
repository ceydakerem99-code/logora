import type { DisorderType, ReportType } from '../types/database';

export type AlertType =
  | 'low_consistency'
  | 'repeated_struggle'
  | 'low_pronunciation'
  | 'missed_sessions'
  | 'performance_drop';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export type NoteType = 'progress' | 'weekly_goal' | 'concern' | 'parent_instruction';

export type MessageType = 'recommendation' | 'weekly_focus' | 'motivation';

export type ActivityFilter = 'all' | 'active' | 'inactive' | 'at_risk';
export type PerformanceFilter = 'all' | 'high' | 'medium' | 'low';

export interface TherapySessionRow {
  id: string;
  child_id: string;
  session_ref: string;
  game_id: string | null;
  disorder: DisorderType | null;
  pathway_stage: string | null;
  therapy_level: number | null;
  age_group: string | null;
  avg_score: number | null;
  avg_pronunciation: number | null;
  avg_fluency: number | null;
  avg_retries: number | null;
  advancement: string | null;
  duration_seconds: number | null;
  rounds: Record<string, unknown>[] | null;
  phoneme_analysis: Record<string, number> | null;
  created_at: string;
}

export interface PhonemeScore {
  phoneme: string;
  accuracy: number;
  attempts: number;
}

export interface ChartPoint {
  label: string;
  value: number;
  date?: string;
}

export interface DisorderPathProgress {
  disorder: DisorderType;
  label: string;
  currentLevel: number;
  maxLevel: number;
  stageLabel: string;
  progressPercent: number;
}

export interface ChildAnalytics {
  childId: string;
  childName: string;
  age: number;
  disorder: DisorderType;
  disorderLabel: string;
  activeTherapyPath: string;
  currentWorld: number;
  currentLevel: number;
  streakDays: number;
  engagementScore: number;
  overallProgress: {
    totalSessions: number;
    worldsCompleted: number;
    crystalsCollected: number;
    levelProgression: number;
  };
  speechPerformance: {
    pronunciationHistory: ChartPoint[];
    fluencyHistory: ChartPoint[];
    speedHistory: ChartPoint[];
    retryPatterns: ChartPoint[];
    currentPronunciation: number;
    currentFluency: number;
    currentSpeed: number;
  };
  consistency: {
    dailyActivity: ChartPoint[];
    weeklyActivity: ChartPoint[];
    streakDays: number;
    sessionsThisWeek: number;
    lastSessionDate: string | null;
  };
  disorderPaths: DisorderPathProgress[];
  phonemes: {
    all: PhonemeScore[];
    strongest: PhonemeScore[];
    weakest: PhonemeScore[];
    problemSounds: PhonemeScore[];
  };
  insights: TherapistInsights;
  lastUpdated: string;
}

export interface TherapistInsights {
  improvementSpeed: number;
  mostImprovedSounds: PhonemeScore[];
  mostDifficultSounds: PhonemeScore[];
  engagementLevel: number;
  rewardMotivationPattern: string;
  overallTrend: 'improving' | 'stable' | 'declining';
}

export interface TherapistAlert {
  id: string;
  therapistId: string;
  childId: string;
  patientId: string | null;
  alertType: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PatientListItem {
  linkId: string;
  patientId: string;
  childId: string | null;
  childName: string;
  parentName: string;
  age: number;
  disorder: DisorderType;
  disorderLabel: string;
  activeTherapyPath: string;
  currentWorld: number;
  currentLevel: number;
  streakStatus: 'active' | 'at_risk' | 'broken';
  engagementScore: number;
  overallScore: number;
  lastSessionDate: string | null;
  sessionsThisWeek: number;
}

export interface VoiceRecordItem {
  id: string;
  childId: string | null;
  expectedText: string | null;
  transcript: string | null;
  audioUrl: string | null;
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  overallScore: number;
  phonemeAnalysis: Record<string, number> | null;
  createdAt: string;
}

export interface TherapistReportData {
  childId: string;
  childName: string;
  reportType: ReportType;
  periodStart: string;
  periodEnd: string;
  overallScore: number;
  summary: string;
  notes: string;
  progress: {
    sessionsCompleted: number;
    consistencyScore: number;
    pronunciationChange: number;
    fluencyChange: number;
    strongestAreas: string[];
    weakAreas: string[];
    recommendations: string[];
  };
}
