import type { UserRole, ExerciseType } from '../types/database';

export type AdminRoleType =
  | 'super_admin'
  | 'content_admin'
  | 'support_admin'
  | 'sponsor_admin'
  | 'analytics_admin';

export type ProfileStatus = 'active' | 'suspended' | 'deleted';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type AiContentStatus = 'pending' | 'approved' | 'rejected' | 'archived';
export type ModerationStatus = 'pending' | 'reviewed' | 'actioned' | 'dismissed';
export type CampaignType = 'reward' | 'toy' | 'coloring_book' | 'limited_offer';
export type SubscriptionTier = 'therapist_license' | 'clinic' | 'adult_premium' | 'family_plan';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'trial';

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  childUsers: number;
  adultUsers: number;
  parentAccounts: number;
  therapistAccounts: number;
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  totalCompletedSessions: number;
  totalVoiceRecordings: number;
  totalRewardsClaimed: number;
  communityActivity: number;
  revenueOverview: {
    mrr: number;
    b2b: number;
    b2c: number;
    activeSubscriptions: number;
  };
  userGrowthTrend: { label: string; count: number }[];
  sessionTrend: { label: string; sessions: number }[];
  roleDistribution: { role: string; count: number }[];
}

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: ProfileStatus;
  flagged: boolean;
  last_active_at: string | null;
  created_at: string;
  childCount?: number;
}

export interface TherapistVerificationRow {
  id: string;
  full_name: string;
  email: string;
  specialization: string | null;
  license_number: string | null;
  clinic_name: string | null;
  years_experience: number | null;
  verification_status: VerificationStatus;
  verified: boolean;
  verification_notes: string | null;
  created_at: string;
}

export interface ContentFlagRow {
  id: string;
  reporter_id: string | null;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  status: ModerationStatus;
  created_at: string;
  reporterName?: string;
}

export interface AiExerciseRow {
  id: string;
  title: string;
  description: string | null;
  exercise_type: ExerciseType;
  difficulty: number;
  phoneme_focus: string | null;
  status: AiContentStatus;
  generation_prompt: string | null;
  created_at: string;
}

export interface UserSearchParams {
  query?: string;
  role?: UserRole | 'all';
  status?: ProfileStatus | 'all';
  activity?: 'all' | 'active' | 'inactive' | 'dau';
  flaggedOnly?: boolean;
}

export interface GlobalAnalytics {
  retentionRate: number;
  churnRate: number;
  avgSessionLength: number;
  exerciseCompletionRate: number;
  worldCompletionRate: number;
  rewardParticipation: number;
  childEngagement: number;
  adultEngagement: number;
  therapistActivity: number;
  engagementTrend: { label: string; child: number; adult: number }[];
  retentionCohorts: { week: string; retained: number }[];
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'critical';
  apiRequests24h: number;
  speechAnalysis24h: number;
  activeSessions: number;
  storageBytes: number;
  storageGb: number;
  errorCount24h: number;
  voiceRecordCount: number;
}
