-- Therapist Child Analytics System

-- Make voice_records audio optional for metadata-only kid sync
ALTER TABLE voice_records ALTER COLUMN audio_url DROP NOT NULL;

-- Child therapy sessions (synced from mobile)
CREATE TABLE child_therapy_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES profiles(id),
  session_ref TEXT NOT NULL,
  game_id TEXT,
  disorder disorder_type,
  pathway_stage TEXT,
  therapy_level INTEGER,
  age_group TEXT,
  avg_score INTEGER CHECK (avg_score >= 0 AND avg_score <= 100),
  avg_pronunciation INTEGER CHECK (avg_pronunciation >= 0 AND avg_pronunciation <= 100),
  avg_fluency INTEGER CHECK (avg_fluency >= 0 AND avg_fluency <= 100),
  avg_retries REAL,
  advancement TEXT,
  duration_seconds INTEGER,
  rounds JSONB DEFAULT '[]',
  phoneme_analysis JSONB DEFAULT '{}',
  visual_support_level TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(child_id, session_ref)
);

-- Periodic analytics snapshots from child device
CREATE TABLE child_analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  disorder disorder_type,
  current_level INTEGER DEFAULT 1,
  current_stage_index INTEGER DEFAULT 0,
  phoneme_stats JSONB DEFAULT '{}',
  worlds_completed INTEGER DEFAULT 0,
  crystals_collected INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  engagement_score INTEGER DEFAULT 0,
  current_world INTEGER DEFAULT 1,
  snapshot_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Therapist alerts
CREATE TABLE therapist_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id),
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Async parent communication (no live chat)
CREATE TABLE therapist_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES child_profiles(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL DEFAULT 'recommendation',
  subject TEXT,
  content TEXT NOT NULL,
  read_by_parent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Extend therapist notes
ALTER TABLE therapist_notes
  ADD COLUMN IF NOT EXISTS note_type TEXT DEFAULT 'progress',
  ADD COLUMN IF NOT EXISTS visible_to_parent BOOLEAN DEFAULT TRUE;

-- Extend exercise assignments with assignment metadata
ALTER TABLE exercise_assignments
  ADD COLUMN IF NOT EXISTS assignment_note TEXT,
  ADD COLUMN IF NOT EXISTS target_phoneme TEXT,
  ADD COLUMN IF NOT EXISTS target_game TEXT,
  ADD COLUMN IF NOT EXISTS repeat_count INTEGER;

-- Indexes
CREATE INDEX idx_child_therapy_sessions_child ON child_therapy_sessions(child_id);
CREATE INDEX idx_child_therapy_sessions_created ON child_therapy_sessions(created_at);
CREATE INDEX idx_child_analytics_snapshots_child ON child_analytics_snapshots(child_id);
CREATE INDEX idx_therapist_alerts_therapist ON therapist_alerts(therapist_id);
CREATE INDEX idx_therapist_alerts_read ON therapist_alerts(therapist_id, read);
CREATE INDEX idx_therapist_messages_patient ON therapist_messages(patient_id);

-- RLS
ALTER TABLE child_therapy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_analytics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can insert child therapy sessions" ON child_therapy_sessions
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
  );

CREATE POLICY "Parents and therapists can view child therapy sessions" ON child_therapy_sessions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM therapist_patient_links
      WHERE therapist_id = auth.uid() AND child_id = child_therapy_sessions.child_id AND status = 'active'
    )
  );

CREATE POLICY "Parents can insert analytics snapshots" ON child_analytics_snapshots
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
  );

CREATE POLICY "Parents and therapists can view analytics snapshots" ON child_analytics_snapshots
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM therapist_patient_links
      WHERE therapist_id = auth.uid() AND child_id = child_analytics_snapshots.child_id AND status = 'active'
    )
  );

CREATE POLICY "Therapists manage own alerts" ON therapist_alerts
  FOR ALL USING (therapist_id = auth.uid());

CREATE POLICY "Therapists manage own messages" ON therapist_messages
  FOR ALL USING (therapist_id = auth.uid());

CREATE POLICY "Patients can view therapist messages" ON therapist_messages
  FOR SELECT USING (patient_id = auth.uid());

CREATE POLICY "Patients can mark messages read" ON therapist_messages
  FOR UPDATE USING (patient_id = auth.uid());

CREATE POLICY "Patients can view parent-visible notes" ON therapist_notes
  FOR SELECT USING (
    visible_to_parent = TRUE AND patient_id = auth.uid()
  );
