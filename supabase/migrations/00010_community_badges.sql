-- Parent community milestone badges

CREATE OR REPLACE FUNCTION award_parent_community_badges(p_user_id UUID DEFAULT auth.uid())
RETURNS void AS $$
DECLARE
  v_role user_role;
  v_created TIMESTAMPTZ;
  v_post_count INT;
  v_progress_count INT;
  v_comment_count INT;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  SELECT role, created_at INTO v_role, v_created FROM profiles WHERE id = p_user_id;
  IF v_role != 'parent' THEN RETURN; END IF;

  SELECT COUNT(*) INTO v_post_count FROM community_posts WHERE user_id = p_user_id AND community_type = 'parent';
  SELECT COUNT(*) INTO v_progress_count FROM community_posts WHERE user_id = p_user_id AND post_type = 'progress';
  SELECT COUNT(*) INTO v_comment_count FROM comments c
    JOIN community_posts cp ON cp.id = c.post_id
    WHERE c.user_id = p_user_id AND cp.community_type = 'parent';

  IF v_created <= NOW() - INTERVAL '30 days' AND (v_post_count + v_comment_count) >= 1 THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (p_user_id, 'supporter_30_day', 'parent')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;

  IF v_post_count >= 5 THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (p_user_id, 'consistency_parent', 'parent')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;

  IF v_progress_count >= 1 THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (p_user_id, 'progress_champion', 'parent')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;

  IF v_comment_count >= 10 THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (p_user_id, 'helpful_member', 'parent')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Therapist clinical contributor badge
CREATE OR REPLACE FUNCTION award_therapist_community_badges(p_user_id UUID DEFAULT auth.uid())
RETURNS void AS $$
DECLARE
  v_role user_role;
  v_exercise_shares INT;
  v_clinical_posts INT;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  SELECT role INTO v_role FROM profiles WHERE id = p_user_id;
  IF v_role != 'therapist' THEN RETURN; END IF;

  SELECT COUNT(*) INTO v_exercise_shares FROM community_posts
    WHERE user_id = p_user_id AND post_type = 'exercise_share';
  SELECT COUNT(*) INTO v_clinical_posts FROM community_posts
    WHERE user_id = p_user_id AND topic IN ('clinical_tips', 'case_discussion', 'strategies');

  IF v_exercise_shares >= 3 OR v_clinical_posts >= 5 THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (p_user_id, 'clinical_contributor', 'therapist')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
