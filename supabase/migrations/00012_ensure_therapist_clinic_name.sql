-- Ensure therapist profile columns exist on older databases
ALTER TABLE therapists
  ADD COLUMN IF NOT EXISTS clinic_name TEXT;
