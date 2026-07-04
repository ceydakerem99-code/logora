export type UserRole = 'adult' | 'parent' | 'therapist' | 'admin';
export type DisorderType = 'articulation' | 'stuttering' | 'apraxia' | 'aphasia' | 'phonological' | 'dyslexia';
export type MascotType = 'panda' | 'fox' | 'owl' | 'rabbit';
export type ExerciseType =
  | 'letter_repetition' | 'syllable_repetition' | 'word_repetition'
  | 'sentence_repetition' | 'story_reading' | 'breathing'
  | 'pacing' | 'rhythm_speaking' | 'naming'
  | 'matching' | 'word_finding' | 'sentence_completion';
export type ReportType = 'weekly' | 'monthly' | 'custom';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  onboarding_completed: boolean;
  language: string;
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
  overall_score: number | null;
  phoneme_analysis: Record<string, number> | null;
  therapist_notes: string | null;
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

export interface CommunityPost {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: 'parent' | 'therapist' | 'general';
  likes_count: number;
  comments_count: number;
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
  created_at: string;
  author?: Profile;
}

export interface TherapistPatientLink {
  id: string;
  therapist_id: string;
  patient_id: string;
  child_id: string | null;
  status: 'active' | 'inactive' | 'pending';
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

export interface TherapistNote {
  id: string;
  therapist_id: string;
  patient_id: string | null;
  child_id: string | null;
  session_date: string;
  content: string;
  voice_record_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface MascotInventory {
  id: string;
  child_id: string;
  mascot: MascotType;
  unlocked_at: string;
  is_active: boolean;
}
