-- Logora Authentication & Role System

-- Parent invite codes (therapist lookup)
CREATE TABLE IF NOT EXISTS parent_invite_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Login history
CREATE TABLE IF NOT EXISTS login_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ip_address TEXT,
  user_agent TEXT,
  device_label TEXT,
  login_method TEXT DEFAULT 'email',
  success BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Active session tracking (metadata alongside Supabase auth sessions)
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  session_token TEXT,
  device_label TEXT,
  platform TEXT,
  ip_address TEXT,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_current BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Therapist connection requests (explicit approval flow)
CREATE TABLE IF NOT EXISTS therapist_connection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  invite_code TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'parent_approved', 'therapist_approved', 'active', 'rejected', 'cancelled')),
  parent_approved_at TIMESTAMPTZ,
  therapist_approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(therapist_id, parent_id, child_id)
);

-- Parent can INSERT pending therapist links
DROP POLICY IF EXISTS "Patients can view own links" ON therapist_patient_links;
CREATE POLICY "Patients can view own links" ON therapist_patient_links
  FOR SELECT USING (patient_id = auth.uid());

CREATE POLICY "Patients can insert pending links" ON therapist_patient_links
  FOR INSERT WITH CHECK (patient_id = auth.uid() AND status = 'pending');

CREATE POLICY "Patients can update own pending links" ON therapist_patient_links
  FOR UPDATE USING (patient_id = auth.uid());

-- Therapist link management (replace ALL with granular)
DROP POLICY IF EXISTS "Therapists can manage own links" ON therapist_patient_links;
CREATE POLICY "Therapists can manage own links" ON therapist_patient_links
  FOR ALL USING (therapist_id = auth.uid());

-- Invite codes RLS
ALTER TABLE parent_invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_connection_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents manage own invite codes" ON parent_invite_codes
  FOR ALL USING (parent_id = auth.uid());

CREATE POLICY "Therapists lookup invite codes" ON parent_invite_codes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'therapist')
  );

CREATE POLICY "Users view own login history" ON login_history
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users insert own login history" ON login_history
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users manage own sessions" ON user_sessions
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Parents manage connection requests" ON therapist_connection_requests
  FOR ALL USING (parent_id = auth.uid());

CREATE POLICY "Therapists manage connection requests" ON therapist_connection_requests
  FOR ALL USING (therapist_id = auth.uid());

-- Lookup parent by invite code (security definer)
CREATE OR REPLACE FUNCTION get_parent_by_invite_code(invite_code TEXT)
RETURNS TABLE(parent_id UUID, parent_name TEXT) AS $$
  SELECT p.id, p.full_name
  FROM parent_invite_codes pic
  JOIN profiles p ON p.id = pic.parent_id
  WHERE pic.code = invite_code
    AND pic.is_active = TRUE
    AND (pic.expires_at IS NULL OR pic.expires_at > NOW());
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Record login and update last_active
CREATE OR REPLACE FUNCTION record_user_login(
  p_user_id UUID,
  p_method TEXT DEFAULT 'email',
  p_device TEXT DEFAULT NULL,
  p_platform TEXT DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
  UPDATE profiles SET last_active_at = NOW() WHERE id = p_user_id;
  INSERT INTO login_history (user_id, login_method, device_label, success)
  VALUES (p_user_id, p_method, COALESCE(p_device, p_platform), TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE INDEX IF NOT EXISTS idx_parent_invite_codes_code ON parent_invite_codes(code);
CREATE INDEX IF NOT EXISTS idx_login_history_user ON login_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_status ON therapist_connection_requests(status);
