-- Logora Speech Therapy Platform - Initial Schema

-- ENUMS
CREATE TYPE user_role AS ENUM ('adult', 'parent', 'therapist', 'admin');

CREATE TYPE disorder_type AS ENUM (
  'articulation',
  'stuttering',
  'apraxia',
  'aphasia',
  'phonological',
  'dyslexia'
);

CREATE TYPE mascot_type AS ENUM (
  'panda',
  'fox',
  'owl',
  'rabbit'
);

CREATE TYPE exercise_type AS ENUM (
  'letter_repetition',
  'syllable_repetition',
  'word_repetition',
  'sentence_repetition',
  'story_reading',
  'breathing',
  'pacing',
  'rhythm_speaking',
  'naming',
  'matching',
  'word_finding',
  'sentence_completion'
);

CREATE TYPE report_type AS ENUM (
  'weekly',
  'monthly',
  'custom'
);

-- PROFILES
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL,
  avatar_url TEXT,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  language TEXT DEFAULT 'tr',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHILD PROFILES
CREATE TABLE child_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 0 AND age <= 18),
  birth_date DATE,
  mascot mascot_type DEFAULT 'panda',
  screen_time_limit INTEGER DEFAULT 30,
  coins INTEGER DEFAULT 0 CHECK (coins >= 0),
  level INTEGER DEFAULT 1 CHECK (level >= 1),
  xp INTEGER DEFAULT 0 CHECK (xp >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- THERAPISTS
CREATE TABLE therapists (
  id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  specialization TEXT,
  license_number TEXT,
  bio TEXT,
  years_experience INTEGER,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- THERAPIST-PATIENT LINKS
CREATE TABLE therapist_patient_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(therapist_id, patient_id, child_id)
);

-- DISORDERS
CREATE TABLE disorders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name disorder_type NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  icon TEXT
);

-- SEED DISORDERS
INSERT INTO disorders (name, display_name, description, icon) VALUES
  ('articulation', 'Artikülasyon', 'Konuşma sesi bozuklukları', 'volume-high'),
  ('stuttering', 'Kekemelik', 'Konuşma akıcılığı bozukluğu', 'pulse'),
  ('apraxia', 'Apraksi', 'Çocukluk çağı konuşma apraksisi', 'brain'),
  ('aphasia', 'Afazi', 'Dil kaybı bozukluğu', 'chatbubbles'),
  ('phonological', 'Fonolojik Bozukluklar', 'Ses sistemi bozuklukları', 'musical-notes'),
  ('dyslexia', 'Disleksi', 'Okuma güçlüğü', 'book');

-- EXERCISES
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disorder_id UUID REFERENCES disorders(id) ON DELETE CASCADE,
  type exercise_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content JSONB NOT NULL DEFAULT '{}',
  difficulty INTEGER DEFAULT 1 CHECK (difficulty >= 1 AND difficulty <= 5),
  target_age_min INTEGER,
  target_age_max INTEGER,
  audio_url TEXT,
  image_url TEXT,
  duration_seconds INTEGER DEFAULT 60,
  is_active BOOLEAN DEFAULT TRUE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CUSTOM EXERCISES (therapist-created)
CREATE TABLE custom_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content JSONB NOT NULL DEFAULT '{}',
  exercise_type exercise_type NOT NULL,
  difficulty INTEGER DEFAULT 1 CHECK (difficulty >= 1 AND difficulty <= 5),
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- THERAPY PLANS
CREATE TABLE therapy_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  disorder_id UUID REFERENCES disorders(id),
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- EXERCISE ASSIGNMENTS
CREATE TABLE exercise_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  plan_id UUID REFERENCES therapy_plans(id) ON DELETE SET NULL,
  exercise_id UUID REFERENCES exercises(id),
  custom_exercise_id UUID REFERENCES custom_exercises(id),
  due_date DATE,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  assigned_at TIMESTAMPTZ DEFAULT NOW()
);

-- VOICE RECORDS
CREATE TABLE voice_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  exercise_id UUID REFERENCES exercises(id),
  custom_exercise_id UUID REFERENCES custom_exercises(id),
  audio_url TEXT NOT NULL,
  duration_seconds REAL,
  transcript TEXT,
  expected_text TEXT,
  pronunciation_score INTEGER CHECK (pronunciation_score >= 0 AND pronunciation_score <= 100),
  fluency_score INTEGER CHECK (fluency_score >= 0 AND fluency_score <= 100),
  speed_score INTEGER CHECK (speed_score >= 0 AND speed_score <= 100),
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  phoneme_analysis JSONB,
  therapist_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PROGRESS REPORTS
CREATE TABLE progress_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  therapist_id UUID REFERENCES therapists(id),
  report_type report_type NOT NULL,
  overall_score INTEGER,
  summary TEXT,
  notes TEXT,
  pdf_url TEXT,
  period_start DATE,
  period_end DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE progress_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES progress_reports(id) ON DELETE CASCADE,
  disorder_id UUID REFERENCES disorders(id),
  exercise_type exercise_type,
  score INTEGER,
  exercises_completed INTEGER DEFAULT 0,
  total_practice_minutes INTEGER DEFAULT 0
);

-- ACHIEVEMENTS
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  badge_icon TEXT,
  coin_reward INTEGER DEFAULT 0,
  requirement_type TEXT,
  requirement_value INTEGER,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  achievement_id UUID REFERENCES achievements(id),
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id),
  UNIQUE(child_id, achievement_id)
);

-- DAILY TASKS
CREATE TABLE daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  coin_reward INTEGER DEFAULT 10,
  xp_reward INTEGER DEFAULT 5,
  exercise_type exercise_type,
  target_count INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE user_daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  task_id UUID REFERENCES daily_tasks(id),
  completed BOOLEAN DEFAULT FALSE,
  progress INTEGER DEFAULT 0,
  date DATE DEFAULT CURRENT_DATE,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, task_id, date),
  UNIQUE(child_id, task_id, date)
);

-- MASCOT INVENTORY
CREATE TABLE mascot_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  mascot mascot_type NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT FALSE,
  UNIQUE(child_id, mascot)
);

-- COMMUNITY
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('parent', 'therapist', 'general')),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- SPONSOR REWARDS
CREATE TABLE sponsor_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_name TEXT NOT NULL,
  reward_name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  coin_cost INTEGER NOT NULL CHECK (coin_cost > 0),
  stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  reward_id UUID REFERENCES sponsor_rewards(id),
  redeemed_at TIMESTAMPTZ DEFAULT NOW()
);

-- SESSION LOGS (for screen time tracking)
CREATE TABLE session_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER
);

-- THERAPIST NOTES
CREATE TABLE therapist_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  session_date DATE DEFAULT CURRENT_DATE,
  content TEXT NOT NULL,
  voice_record_id UUID REFERENCES voice_records(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- NOTIFICATIONS
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT NOT NULL,
  data JSONB,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_child_profiles_parent ON child_profiles(parent_id);
CREATE INDEX idx_therapist_patient_links_therapist ON therapist_patient_links(therapist_id);
CREATE INDEX idx_therapist_patient_links_patient ON therapist_patient_links(patient_id);
CREATE INDEX idx_exercises_disorder ON exercises(disorder_id);
CREATE INDEX idx_exercises_type ON exercises(type);
CREATE INDEX idx_exercise_assignments_patient ON exercise_assignments(patient_id);
CREATE INDEX idx_exercise_assignments_child ON exercise_assignments(child_id);
CREATE INDEX idx_voice_records_user ON voice_records(user_id);
CREATE INDEX idx_voice_records_child ON voice_records(child_id);
CREATE INDEX idx_voice_records_created ON voice_records(created_at);
CREATE INDEX idx_progress_reports_user ON progress_reports(user_id);
CREATE INDEX idx_progress_reports_child ON progress_reports(child_id);
CREATE INDEX idx_community_posts_category ON community_posts(category);
CREATE INDEX idx_community_posts_created ON community_posts(created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, read);
CREATE INDEX idx_user_daily_tasks_date ON user_daily_tasks(date);
CREATE INDEX idx_session_logs_child ON session_logs(child_id);

-- FUNCTIONS

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER child_profiles_updated_at BEFORE UPDATE ON child_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER community_posts_updated_at BEFORE UPDATE ON community_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER therapist_notes_updated_at BEFORE UPDATE ON therapist_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Increment comment count
CREATE OR REPLACE FUNCTION increment_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER comments_increment AFTER INSERT ON comments
  FOR EACH ROW EXECUTE FUNCTION increment_comments_count();

-- Handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'adult')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
