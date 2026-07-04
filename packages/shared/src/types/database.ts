export type UserRole = 'adult' | 'parent' | 'therapist' | 'admin';
export type ProfileStatus = 'active' | 'suspended' | 'deleted';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type AdminRoleType = 'super_admin' | 'content_admin' | 'support_admin' | 'sponsor_admin' | 'analytics_admin';
export type SubscriptionTier = 'therapist_license' | 'clinic' | 'adult_premium' | 'family_plan';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'trial';
export type DisorderType = 'articulation' | 'stuttering' | 'apraxia' | 'aphasia' | 'phonological' | 'dyslexia';
export type MascotType = 'lion' | 'panda' | 'fox' | 'owl' | 'rabbit';
export type ExerciseType =
  | 'letter_repetition'
  | 'syllable_repetition'
  | 'word_repetition'
  | 'sentence_repetition'
  | 'story_reading'
  | 'breathing'
  | 'pacing'
  | 'rhythm_speaking'
  | 'naming'
  | 'matching'
  | 'word_finding'
  | 'sentence_completion';
export type ReportType = 'weekly' | 'monthly' | 'custom';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  onboarding_completed: boolean;
  language: string;
  status: ProfileStatus;
  last_active_at: string | null;
  flagged: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChildProfile {
  id: string;
  parent_id: string;
  full_name: string;
  age: number;
  birth_date: string | null;
  mascot: MascotType;
  screen_time_limit: number;
  coins: number;
  level: number;
  xp: number;
  created_at: string;
  updated_at: string;
}

export interface Therapist {
  id: string;
  specialization: string | null;
  license_number: string | null;
  clinic_name: string | null;
  bio: string | null;
  years_experience: number | null;
  verified: boolean;
  verification_status: VerificationStatus | null;
  verification_notes: string | null;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
}

export interface TherapistPatientLink {
  id: string;
  therapist_id: string;
  patient_id: string;
  child_id: string | null;
  status: 'active' | 'inactive' | 'pending';
  created_at: string;
}

export interface Disorder {
  id: string;
  name: DisorderType;
  display_name: string;
  description: string | null;
  icon: string | null;
}

export interface Exercise {
  id: string;
  disorder_id: string;
  type: ExerciseType;
  title: string;
  description: string | null;
  content: Record<string, any>;
  difficulty: number;
  target_age_min: number | null;
  target_age_max: number | null;
  audio_url: string | null;
  image_url: string | null;
  duration_seconds: number;
  is_active: boolean;
  order_index: number;
  created_at: string;
}

export interface CustomExercise {
  id: string;
  therapist_id: string;
  patient_id: string;
  child_id: string | null;
  title: string;
  description: string | null;
  content: Record<string, any>;
  exercise_type: ExerciseType;
  difficulty: number;
  is_approved: boolean;
  created_at: string;
}

export interface TherapyPlan {
  id: string;
  therapist_id: string;
  patient_id: string | null;
  child_id: string | null;
  title: string;
  description: string | null;
  disorder_id: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ExerciseAssignment {
  id: string;
  therapist_id: string;
  patient_id: string | null;
  child_id: string | null;
  plan_id: string | null;
  exercise_id: string | null;
  custom_exercise_id: string | null;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  assigned_at: string;
}

export interface VoiceRecord {
  id: string;
  user_id: string | null;
  child_id: string | null;
  exercise_id: string | null;
  custom_exercise_id: string | null;
  audio_url: string;
  duration_seconds: number | null;
  transcript: string | null;
  expected_text: string | null;
  pronunciation_score: number | null;
  fluency_score: number | null;
  speed_score: number | null;
  rhythm_score: number | null;
  pause_score: number | null;
  overall_score: number | null;
  phoneme_analysis: Record<string, number> | null;
  word_scores: unknown[] | null;
  fluency_metrics: Record<string, unknown> | null;
  speed_metrics: Record<string, unknown> | null;
  pause_metrics: Record<string, unknown> | null;
  rhythm_metrics: Record<string, unknown> | null;
  phoneme_errors: unknown[] | null;
  feedback: string[] | Record<string, unknown> | null;
  audience_feedback: Record<string, unknown> | null;
  analysis_version: string | null;
  language: string | null;
  exercise_type: string | null;
  attempt_number: number | null;
  session_id: string | null;
  analysis_payload: Record<string, unknown> | null;
  therapist_notes: string | null;
  created_at: string;
}

export interface ProgressReport {
  id: string;
  user_id: string | null;
  child_id: string | null;
  therapist_id: string | null;
  report_type: ReportType;
  overall_score: number | null;
  summary: string | null;
  notes: string | null;
  pdf_url: string | null;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string | null;
  badge_icon: string | null;
  coin_reward: number;
  requirement_type: string | null;
  requirement_value: number | null;
  is_active: boolean;
}

export interface UserAchievement {
  id: string;
  user_id: string | null;
  child_id: string | null;
  achievement_id: string;
  unlocked_at: string;
}

export interface DailyTask {
  id: string;
  title: string;
  description: string | null;
  coin_reward: number;
  xp_reward: number;
  exercise_type: ExerciseType | null;
  target_count: number;
  is_active: boolean;
}

export interface UserDailyTask {
  id: string;
  user_id: string | null;
  child_id: string | null;
  task_id: string;
  completed: boolean;
  progress: number;
  date: string;
  completed_at: string | null;
}

export interface MascotInventory {
  id: string;
  child_id: string;
  mascot: MascotType;
  unlocked_at: string;
  is_active: boolean;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: 'parent' | 'therapist' | 'general';
  community_type: 'parent' | 'therapist';
  post_type: 'text' | 'image' | 'progress' | 'question' | 'therapy_tip' | 'exercise_share';
  topic: string | null;
  tags: string[];
  image_url: string | null;
  exercise_id: string | null;
  status: 'active' | 'flagged' | 'removed';
  likes_count: number;
  comments_count: number;
  saves_count: number;
  reactions_summary: Record<string, number>;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  author?: Profile;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  parent_comment_id: string | null;
  mentions: string[];
  status: 'active' | 'flagged' | 'removed';
  created_at: string;
  author?: Profile;
}

export interface SponsorReward {
  id: string;
  sponsor_id: string | null;
  campaign_id: string | null;
  sponsor_name: string;
  reward_name: string;
  description: string | null;
  image_url: string | null;
  coin_cost: number;
  stock: number;
  rarity: string | null;
  unlock_condition: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  price_monthly: number | null;
  price_yearly?: number | null;
  currency?: string;
  billing_period?: 'monthly' | 'yearly';
  provider?: 'stripe' | 'apple' | 'google' | 'manual';
  provider_customer_id?: string | null;
  provider_subscription_id?: string | null;
  seats: number;
  trial_ends_at?: string | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean;
  starts_at: string;
  ends_at: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  type: string;
  data: Record<string, any> | null;
  read: boolean;
  created_at: string;
}

export interface SessionLog {
  id: string;
  user_id: string | null;
  child_id: string | null;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number | null;
}

export interface TherapistNote {
  id: string;
  therapist_id: string;
  patient_id: string | null;
  child_id: string | null;
  session_date: string;
  content: string;
  voice_record_id: string | null;
  note_type?: string | null;
  visible_to_parent?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChildTherapySession {
  id: string;
  child_id: string;
  parent_id: string | null;
  session_ref: string;
  game_id: string | null;
  disorder: DisorderType | null;
  pathway_stage: string | null;
  therapy_level: number | null;
  avg_score: number | null;
  avg_pronunciation: number | null;
  avg_fluency: number | null;
  created_at: string;
}

export interface TherapistAlertRecord {
  id: string;
  therapist_id: string;
  child_id: string | null;
  patient_id: string | null;
  alert_type: string;
  severity: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface TherapistMessage {
  id: string;
  therapist_id: string;
  patient_id: string;
  child_id: string | null;
  message_type: string;
  subject: string | null;
  content: string;
  read_by_parent: boolean;
  created_at: string;
}
