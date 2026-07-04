import type { GameId } from '../kids/games';
import type { WorldId } from '../kids/worlds';
import type { TherapyDisorder } from '../kids/therapy/types';

export type TherapyGoalId =
  | 'pronunciation'
  | 'fluency'
  | 'stuttering'
  | 'vocabulary'
  | 'reading'
  | 'confidence';

export type ScreenTimeOption = 15 | 30 | 45 | 60 | 90 | 120;

export interface ContentControlSettings {
  lockedGames: GameId[];
  lockedWorlds: WorldId[];
  storyProgressionLocked: boolean;
  rewardIslandLocked: boolean;
  sponsorRewardsVisible: boolean;
  communityAccess: boolean;
}

export interface RewardControlSettings {
  requirePurchaseApproval: boolean;
  allowPhysicalRewards: boolean;
  allowSponsorRewards: boolean;
  maxDailyCoinSpend: number;
  parentApprovalRequired: boolean;
}

export interface SafeModeSettings {
  enabled: boolean;
  blockExternalLinks: boolean;
  blockDirectPurchases: boolean;
  blockUnsafeChat: boolean;
  requireParentApproval: boolean;
}

export interface ParentNotificationPrefs {
  sessionCompleted: boolean;
  streakMilestones: boolean;
  therapistUpdates: boolean;
  rewardUnlocks: boolean;
  weeklySummaries: boolean;
}

export interface TherapistConnection {
  linkId: string | null;
  therapistId: string | null;
  therapistName: string | null;
  status: 'none' | 'pending' | 'active';
  inviteCode: string | null;
  connectedAt: string | null;
}

export interface ChildParentSettings {
  childId: string;
  therapyGoals: TherapyGoalId[];
  disorder: TherapyDisorder;
  screenTimeEnabled: boolean;
  screenTimeLimitMinutes: ScreenTimeOption;
  contentControl: ContentControlSettings;
  rewardControl: RewardControlSettings;
  safeMode: SafeModeSettings;
  notifications: ParentNotificationPrefs;
  therapist: TherapistConnection;
}

export interface VoiceHistoryEntry {
  id: string;
  childId: string;
  gameId: string;
  expectedText: string;
  transcript: string;
  overallScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  audioUri: string | null;
  timestamp: string;
}

export interface ParentNotification {
  id: string;
  childId: string;
  type: 'session' | 'streak' | 'therapist' | 'reward' | 'weekly';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface WeeklyReportData {
  id: string;
  childId: string;
  childName: string;
  weekLabel: string;
  periodStart: string;
  periodEnd: string;
  sessionsCompleted: number;
  overallScore: number;
  scoreChange: number;
  speechConsistency: number;
  strongestImprovements: string[];
  problemAreas: string[];
  therapistRecommendations: string[];
  engagementLevel: number;
  streakDays: number;
  worldsCompleted: number;
  rewardsEarned: number;
}

export const DEFAULT_CONTENT_CONTROL: ContentControlSettings = {
  lockedGames: [],
  lockedWorlds: [],
  storyProgressionLocked: false,
  rewardIslandLocked: false,
  sponsorRewardsVisible: true,
  communityAccess: false,
};

export const DEFAULT_REWARD_CONTROL: RewardControlSettings = {
  requirePurchaseApproval: true,
  allowPhysicalRewards: false,
  allowSponsorRewards: true,
  maxDailyCoinSpend: 100,
  parentApprovalRequired: true,
};

export const DEFAULT_SAFE_MODE: SafeModeSettings = {
  enabled: true,
  blockExternalLinks: true,
  blockDirectPurchases: true,
  blockUnsafeChat: true,
  requireParentApproval: true,
};

export const DEFAULT_NOTIFICATION_PREFS: ParentNotificationPrefs = {
  sessionCompleted: true,
  streakMilestones: true,
  therapistUpdates: true,
  rewardUnlocks: true,
  weeklySummaries: true,
};

export function createDefaultChildSettings(childId: string): ChildParentSettings {
  return {
    childId,
    therapyGoals: ['pronunciation'],
    disorder: 'articulation',
    screenTimeEnabled: true,
    screenTimeLimitMinutes: 30,
    contentControl: { ...DEFAULT_CONTENT_CONTROL },
    rewardControl: { ...DEFAULT_REWARD_CONTROL },
    safeMode: { ...DEFAULT_SAFE_MODE },
    notifications: { ...DEFAULT_NOTIFICATION_PREFS },
    therapist: {
      linkId: null,
      therapistId: null,
      therapistName: null,
      status: 'none',
      inviteCode: null,
      connectedAt: null,
    },
  };
}
