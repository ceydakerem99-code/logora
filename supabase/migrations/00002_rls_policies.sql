-- Row Level Security Policies

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapists ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_patient_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapy_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE mascot_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsor_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Therapists can view patient profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM therapist_patient_links
      WHERE therapist_id = auth.uid() AND patient_id = profiles.id AND status = 'active'
    )
  );

-- CHILD PROFILES
CREATE POLICY "Parents can manage own children" ON child_profiles
  FOR ALL USING (parent_id = auth.uid());
CREATE POLICY "Therapists can view linked children" ON child_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM therapist_patient_links
      WHERE therapist_id = auth.uid() AND child_id = child_profiles.id AND status = 'active'
    )
  );

-- THERAPISTS
CREATE POLICY "Anyone can view therapist profiles" ON therapists
  FOR SELECT USING (true);
CREATE POLICY "Therapists can update own profile" ON therapists
  FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Therapists can insert own profile" ON therapists
  FOR INSERT WITH CHECK (id = auth.uid());

-- THERAPIST-PATIENT LINKS
CREATE POLICY "Therapists can manage own links" ON therapist_patient_links
  FOR ALL USING (therapist_id = auth.uid());
CREATE POLICY "Patients can view own links" ON therapist_patient_links
  FOR SELECT USING (patient_id = auth.uid());

-- EXERCISES (public read)
CREATE POLICY "Anyone can view active exercises" ON exercises
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage exercises" ON exercises
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- CUSTOM EXERCISES
CREATE POLICY "Therapists can manage own custom exercises" ON custom_exercises
  FOR ALL USING (therapist_id = auth.uid());
CREATE POLICY "Patients can view assigned custom exercises" ON custom_exercises
  FOR SELECT USING (patient_id = auth.uid());

-- THERAPY PLANS
CREATE POLICY "Therapists can manage own plans" ON therapy_plans
  FOR ALL USING (therapist_id = auth.uid());
CREATE POLICY "Patients can view own plans" ON therapy_plans
  FOR SELECT USING (patient_id = auth.uid());

-- EXERCISE ASSIGNMENTS
CREATE POLICY "Therapists can manage assignments" ON exercise_assignments
  FOR ALL USING (therapist_id = auth.uid());
CREATE POLICY "Patients can view/update own assignments" ON exercise_assignments
  FOR SELECT USING (patient_id = auth.uid());
CREATE POLICY "Patients can complete assignments" ON exercise_assignments
  FOR UPDATE USING (patient_id = auth.uid());

-- VOICE RECORDS
CREATE POLICY "Users can manage own voice records" ON voice_records
  FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Therapists can view patient voice records" ON voice_records
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM therapist_patient_links
      WHERE therapist_id = auth.uid()
      AND (patient_id = voice_records.user_id OR child_id = voice_records.child_id)
      AND status = 'active'
    )
  );

-- PROGRESS REPORTS
CREATE POLICY "Users can view own reports" ON progress_reports
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Therapists can manage reports" ON progress_reports
  FOR ALL USING (therapist_id = auth.uid());

CREATE POLICY "Report details visible to report owner" ON progress_details
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM progress_reports
      WHERE progress_reports.id = progress_details.report_id
      AND (progress_reports.user_id = auth.uid() OR progress_reports.therapist_id = auth.uid())
    )
  );

-- ACHIEVEMENTS (public read)
CREATE POLICY "Anyone can view achievements" ON achievements
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own achievements" ON user_achievements
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert achievements" ON user_achievements
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- DAILY TASKS (public read)
CREATE POLICY "Anyone can view daily tasks" ON daily_tasks
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can manage own daily tasks" ON user_daily_tasks
  FOR ALL USING (user_id = auth.uid());

-- MASCOT INVENTORY
CREATE POLICY "Parents can manage child mascots" ON mascot_inventory
  FOR ALL USING (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
  );

-- COMMUNITY
CREATE POLICY "Anyone can view posts" ON community_posts
  FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON community_posts
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own posts" ON community_posts
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own posts" ON community_posts
  FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "Anyone can view comments" ON comments
  FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON comments
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own comments" ON comments
  FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "Users can manage own likes" ON post_likes
  FOR ALL USING (user_id = auth.uid());

-- SPONSOR REWARDS (public read)
CREATE POLICY "Anyone can view active rewards" ON sponsor_rewards
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own redemptions" ON reward_redemptions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can redeem" ON reward_redemptions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- SESSION LOGS
CREATE POLICY "Users can manage own session logs" ON session_logs
  FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Parents can view child sessions" ON session_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM child_profiles WHERE id = child_id AND parent_id = auth.uid())
  );

-- THERAPIST NOTES
CREATE POLICY "Therapists can manage own notes" ON therapist_notes
  FOR ALL USING (therapist_id = auth.uid());

-- NOTIFICATIONS
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());
