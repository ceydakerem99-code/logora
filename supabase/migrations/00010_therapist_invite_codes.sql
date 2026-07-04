-- Therapist invite codes (parents/children join via code or QR)
CREATE TABLE IF NOT EXISTS therapist_invite_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  regenerated_at TIMESTAMPTZ
);

ALTER TABLE therapist_invite_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists manage own invite codes" ON therapist_invite_codes
  FOR ALL USING (auth.uid() = therapist_id);

CREATE POLICY "Authenticated users lookup active therapist codes" ON therapist_invite_codes
  FOR SELECT USING (is_active = TRUE);

CREATE OR REPLACE FUNCTION get_therapist_by_invite_code(invite_code TEXT)
RETURNS TABLE(therapist_id UUID, therapist_name TEXT) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT t.id, p.full_name
  FROM therapist_invite_codes tic
  JOIN therapists t ON t.id = tic.therapist_id
  JOIN profiles p ON p.id = t.id
  WHERE tic.code = upper(invite_code)
    AND tic.is_active = TRUE
    AND (tic.expires_at IS NULL OR tic.expires_at > NOW());
$$;

CREATE INDEX IF NOT EXISTS idx_therapist_invite_codes_code ON therapist_invite_codes(code);
