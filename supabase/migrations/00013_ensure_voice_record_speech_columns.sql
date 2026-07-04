-- Ensure speech analysis columns exist on older databases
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

ALTER TABLE voice_records ALTER COLUMN audio_url DROP NOT NULL;
