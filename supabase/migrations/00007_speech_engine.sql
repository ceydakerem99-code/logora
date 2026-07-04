-- Logora Speech Analysis Engine — extended voice_records schema

ALTER TABLE voice_records
  ADD COLUMN IF NOT EXISTS rhythm_score INTEGER CHECK (rhythm_score >= 0 AND rhythm_score <= 100),
  ADD COLUMN IF NOT EXISTS pause_score INTEGER CHECK (pause_score >= 0 AND pause_score <= 100),
  ADD COLUMN IF NOT EXISTS word_scores JSONB,
  ADD COLUMN IF NOT EXISTS fluency_metrics JSONB,
  ADD COLUMN IF NOT EXISTS speed_metrics JSONB,
  ADD COLUMN IF NOT EXISTS pause_metrics JSONB,
  ADD COLUMN IF NOT EXISTS rhythm_metrics JSONB,
  ADD COLUMN IF NOT EXISTS phoneme_errors JSONB,
  ADD COLUMN IF NOT EXISTS feedback JSONB,
  ADD COLUMN IF NOT EXISTS audience_feedback JSONB,
  ADD COLUMN IF NOT EXISTS analysis_version TEXT DEFAULT '1.0.0',
  ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'tr',
  ADD COLUMN IF NOT EXISTS exercise_type TEXT,
  ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS session_id UUID,
  ADD COLUMN IF NOT EXISTS analysis_payload JSONB;

CREATE INDEX IF NOT EXISTS idx_voice_records_session ON voice_records(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_records_child_created ON voice_records(child_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_voice_records_user_created ON voice_records(user_id, created_at DESC);

COMMENT ON COLUMN voice_records.analysis_payload IS 'Full SpeechAnalysisResult JSON — performance metrics only, not diagnostic';

-- Speech analysis audit log (privacy / compliance)
CREATE TABLE IF NOT EXISTS speech_analysis_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voice_record_id UUID REFERENCES voice_records(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  child_id UUID REFERENCES child_profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('analyze', 'view', 'export', 'delete')),
  engine_version TEXT,
  language TEXT DEFAULT 'tr',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE speech_analysis_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own speech logs" ON speech_analysis_logs
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users insert own speech logs" ON speech_analysis_logs
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins view all speech logs" ON speech_analysis_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
