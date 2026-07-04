-- Therapist Main System extensions

ALTER TABLE therapists
  ADD COLUMN IF NOT EXISTS clinic_name TEXT;

-- Therapy plan items (exercises within a plan)
CREATE TABLE IF NOT EXISTS therapy_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES therapy_plans(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id),
  custom_exercise_id UUID REFERENCES custom_exercises(id),
  exercise_type TEXT,
  title TEXT NOT NULL,
  difficulty INTEGER DEFAULT 1 CHECK (difficulty >= 1 AND difficulty <= 5),
  phoneme_focus TEXT,
  session_order INTEGER DEFAULT 0,
  repeat_count INTEGER DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scheduled tasks / therapy cycles
CREATE TABLE IF NOT EXISTS therapist_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES profiles(id),
  child_id UUID REFERENCES child_profiles(id),
  plan_id UUID REFERENCES therapy_plans(id) ON DELETE SET NULL,
  assignment_id UUID REFERENCES exercise_assignments(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  schedule_type TEXT NOT NULL DEFAULT 'deadline',
  due_at TIMESTAMPTZ NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved exercise templates (reusable)
CREATE TABLE IF NOT EXISTS exercise_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  exercise_type TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  difficulty INTEGER DEFAULT 2,
  disorder_focus TEXT,
  phoneme_focus TEXT,
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create therapists row when profile role is therapist
CREATE OR REPLACE FUNCTION ensure_therapist_profile()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'therapist' THEN
    INSERT INTO therapists (id)
    VALUES (NEW.id)
    ON CONFLICT (id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS ensure_therapist_profile_trigger ON profiles;
CREATE TRIGGER ensure_therapist_profile_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION ensure_therapist_profile();

-- Backfill existing therapist profiles
INSERT INTO therapists (id)
SELECT id FROM profiles WHERE role = 'therapist'
ON CONFLICT (id) DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_therapy_plan_items_plan ON therapy_plan_items(plan_id);
CREATE INDEX IF NOT EXISTS idx_therapist_schedules_therapist ON therapist_schedules(therapist_id);
CREATE INDEX IF NOT EXISTS idx_therapist_schedules_due ON therapist_schedules(due_at);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_therapist ON exercise_templates(therapist_id);

-- RLS
ALTER TABLE therapy_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists manage plan items via own plans" ON therapy_plan_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM therapy_plans
      WHERE therapy_plans.id = therapy_plan_items.plan_id
      AND therapy_plans.therapist_id = auth.uid()
    )
  );

CREATE POLICY "Therapists manage own schedules" ON therapist_schedules
  FOR ALL USING (therapist_id = auth.uid());

CREATE POLICY "Patients can view own schedules" ON therapist_schedules
  FOR SELECT USING (patient_id = auth.uid());

CREATE POLICY "Therapists manage own templates" ON exercise_templates
  FOR ALL USING (therapist_id = auth.uid());
