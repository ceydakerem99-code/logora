-- Logora Admin System

-- Profile extensions
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS flagged BOOLEAN DEFAULT FALSE;

-- Therapist verification workflow
ALTER TABLE therapists
  ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS verification_notes TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES profiles(id);

UPDATE therapists SET verification_status = 'approved' WHERE verified = TRUE AND verification_status = 'pending';

-- Admin role assignments (sub-roles)
CREATE TYPE admin_role_type AS ENUM (
  'super_admin',
  'content_admin',
  'support_admin',
  'sponsor_admin',
  'analytics_admin'
);

CREATE TABLE IF NOT EXISTS admin_role_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  admin_role admin_role_type NOT NULL,
  assigned_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, admin_role)
);

-- Sponsors
CREATE TABLE IF NOT EXISTS sponsors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  contact_email TEXT,
  website_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sponsor campaigns
CREATE TYPE campaign_type AS ENUM (
  'reward',
  'toy',
  'coloring_book',
  'limited_offer'
);

CREATE TABLE IF NOT EXISTS sponsor_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_id UUID NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  campaign_type campaign_type NOT NULL DEFAULT 'reward',
  coin_cost INTEGER DEFAULT 0,
  stock INTEGER DEFAULT 0,
  redemptions_count INTEGER DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sponsor_rewards
  ADD COLUMN IF NOT EXISTS sponsor_id UUID REFERENCES sponsors(id),
  ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES sponsor_campaigns(id),
  ADD COLUMN IF NOT EXISTS rarity TEXT DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  ADD COLUMN IF NOT EXISTS unlock_condition TEXT;

-- AI-generated exercises (pending admin review)
CREATE TYPE ai_content_status AS ENUM ('pending', 'approved', 'rejected', 'archived');

CREATE TABLE IF NOT EXISTS ai_generated_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  exercise_type exercise_type NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  difficulty INTEGER DEFAULT 2,
  target_age_min INTEGER,
  target_age_max INTEGER,
  phoneme_focus TEXT,
  disorder_id UUID REFERENCES disorders(id),
  generation_prompt TEXT,
  status ai_content_status DEFAULT 'pending',
  reviewed_by UUID REFERENCES profiles(id),
  review_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- Moderation & flagging
CREATE TYPE moderation_target AS ENUM ('post', 'comment', 'user', 'exercise');
CREATE TYPE moderation_status AS ENUM ('pending', 'reviewed', 'actioned', 'dismissed');

CREATE TABLE IF NOT EXISTS content_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES profiles(id),
  target_type moderation_target NOT NULL,
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status moderation_status DEFAULT 'pending',
  reviewed_by UUID REFERENCES profiles(id),
  action_taken TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id),
  target_type moderation_target NOT NULL,
  target_id UUID NOT NULL,
  action TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscriptions
CREATE TYPE subscription_tier AS ENUM (
  'therapist_license',
  'clinic',
  'adult_premium',
  'family_plan'
);

CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired', 'trial');

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tier subscription_tier NOT NULL,
  status subscription_status DEFAULT 'active',
  price_monthly NUMERIC(10,2),
  seats INTEGER DEFAULT 1,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Global admin announcements
CREATE TABLE IF NOT EXISTS admin_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  announcement_type TEXT DEFAULT 'global' CHECK (announcement_type IN ('global', 'maintenance', 'campaign', 'sponsor')),
  target_roles user_role[],
  sent_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reward economy config
CREATE TABLE IF NOT EXISTS reward_economy_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL DEFAULT '{}',
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO reward_economy_config (key, value) VALUES
  ('coin_rates', '{"session_complete": 10, "daily_task": 5, "achievement": 25, "streak_bonus": 15}'),
  ('pricing_tiers', '{"common": 50, "rare": 150, "epic": 400, "legendary": 1000}')
ON CONFLICT (key) DO NOTHING;

-- Voice storage & cleanup logs
CREATE TABLE IF NOT EXISTS voice_cleanup_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES profiles(id),
  records_removed INTEGER DEFAULT 0,
  bytes_freed BIGINT DEFAULT 0,
  criteria TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin audit log
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System health snapshots
CREATE TABLE IF NOT EXISTS system_health_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_requests_24h INTEGER DEFAULT 0,
  speech_analysis_24h INTEGER DEFAULT 0,
  active_sessions INTEGER DEFAULT 0,
  storage_bytes BIGINT DEFAULT 0,
  error_count_24h INTEGER DEFAULT 0,
  status TEXT DEFAULT 'healthy',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_last_active ON profiles(last_active_at);
CREATE INDEX IF NOT EXISTS idx_therapists_verification ON therapists(verification_status);
CREATE INDEX IF NOT EXISTS idx_content_flags_status ON content_flags(status);
CREATE INDEX IF NOT EXISTS idx_ai_exercises_status ON ai_generated_exercises(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at);

-- RLS helper
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Admin RLS policies
ALTER TABLE admin_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsor_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generated_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_economy_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_cleanup_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_health_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage admin roles" ON admin_role_assignments FOR ALL USING (is_admin());
CREATE POLICY "Admins manage sponsors" ON sponsors FOR ALL USING (is_admin());
CREATE POLICY "Admins manage campaigns" ON sponsor_campaigns FOR ALL USING (is_admin());
CREATE POLICY "Admins manage AI exercises" ON ai_generated_exercises FOR ALL USING (is_admin());
CREATE POLICY "Admins manage flags" ON content_flags FOR ALL USING (is_admin());
CREATE POLICY "Admins manage moderation" ON moderation_actions FOR ALL USING (is_admin());
CREATE POLICY "Admins manage subscriptions" ON subscriptions FOR ALL USING (is_admin());
CREATE POLICY "Admins manage announcements" ON admin_announcements FOR ALL USING (is_admin());
CREATE POLICY "Admins manage economy" ON reward_economy_config FOR ALL USING (is_admin());
CREATE POLICY "Admins manage cleanup logs" ON voice_cleanup_logs FOR ALL USING (is_admin());
CREATE POLICY "Admins read audit log" ON admin_audit_log FOR SELECT USING (is_admin());
CREATE POLICY "Admins insert audit log" ON admin_audit_log FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admins manage health" ON system_health_snapshots FOR ALL USING (is_admin());

-- Extended admin policies on existing tables
CREATE POLICY "Admins manage profiles" ON profiles FOR ALL USING (is_admin());
CREATE POLICY "Admins manage child profiles" ON child_profiles FOR ALL USING (is_admin());
CREATE POLICY "Admins manage therapists" ON therapists FOR ALL USING (is_admin());
CREATE POLICY "Admins manage custom exercises" ON custom_exercises FOR ALL USING (is_admin());
CREATE POLICY "Admins manage sponsor rewards" ON sponsor_rewards FOR ALL USING (is_admin());
CREATE POLICY "Admins manage achievements" ON achievements FOR ALL USING (is_admin());
CREATE POLICY "Admins manage daily tasks" ON daily_tasks FOR ALL USING (is_admin());
CREATE POLICY "Admins moderate community posts" ON community_posts FOR ALL USING (is_admin());
CREATE POLICY "Admins moderate comments" ON comments FOR ALL USING (is_admin());
CREATE POLICY "Admins view all voice records" ON voice_records FOR SELECT USING (is_admin());
CREATE POLICY "Admins view session logs" ON session_logs FOR SELECT USING (is_admin());
CREATE POLICY "Admins view redemptions" ON reward_redemptions FOR SELECT USING (is_admin());
