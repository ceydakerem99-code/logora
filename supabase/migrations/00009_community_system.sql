-- Logora Community System — safe support layer (NOT social media)
-- Separate Parent & Therapist communities; adults blocked

-- ─── Enums ───────────────────────────────────────────────────────────────────

CREATE TYPE community_type AS ENUM ('parent', 'therapist');

CREATE TYPE community_post_type AS ENUM (
  'text',
  'image',
  'progress',
  'question',
  'therapy_tip',
  'exercise_share'
);

CREATE TYPE community_post_status AS ENUM ('active', 'flagged', 'removed');

CREATE TYPE community_reaction_type AS ENUM ('like', 'support', 'helpful', 'celebrate');

CREATE TYPE community_report_reason AS ENUM (
  'spam',
  'abuse',
  'misinformation',
  'inappropriate',
  'other'
);

CREATE TYPE community_badge_type AS ENUM (
  'verified_therapist',
  'supporter_30_day',
  'consistency_parent',
  'progress_champion',
  'helpful_member',
  'clinical_contributor'
);

-- ─── Extend community_posts ──────────────────────────────────────────────────

ALTER TABLE community_posts
  ADD COLUMN IF NOT EXISTS community_type community_type,
  ADD COLUMN IF NOT EXISTS post_type community_post_type DEFAULT 'text',
  ADD COLUMN IF NOT EXISTS topic TEXT,
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS exercise_id UUID REFERENCES exercises(id),
  ADD COLUMN IF NOT EXISTS status community_post_status DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS saves_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reactions_summary JSONB DEFAULT '{"like":0,"support":0,"helpful":0,"celebrate":0}';

-- Migrate legacy category → community_type
UPDATE community_posts SET community_type = 'parent'::community_type
  WHERE category = 'parent' AND community_type IS NULL;
UPDATE community_posts SET community_type = 'therapist'::community_type
  WHERE category = 'therapist' AND community_type IS NULL;
UPDATE community_posts SET community_type = 'parent'::community_type
  WHERE category = 'general' AND community_type IS NULL;

ALTER TABLE community_posts
  ALTER COLUMN community_type SET NOT NULL;

-- ─── Reactions (multi-type, not just likes) ──────────────────────────────────

CREATE TABLE IF NOT EXISTS community_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reaction_type community_reaction_type NOT NULL DEFAULT 'like',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id, reaction_type)
);

CREATE TABLE IF NOT EXISTS community_comment_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reaction_type community_reaction_type NOT NULL DEFAULT 'like',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(comment_id, user_id, reaction_type)
);

-- ─── Saved posts ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS community_saved_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- ─── Community reports (uses content_flags + dedicated view) ─────────────────

CREATE TABLE IF NOT EXISTS community_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment')),
  target_id UUID NOT NULL,
  reason community_report_reason NOT NULL,
  details TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'actioned', 'dismissed')),
  reviewed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- ─── Community badges ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS community_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_type community_badge_type NOT NULL,
  community_type community_type NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_type)
);

-- ─── Extend comments ─────────────────────────────────────────────────────────

ALTER TABLE comments
  ADD COLUMN IF NOT EXISTS parent_comment_id UUID REFERENCES comments(id),
  ADD COLUMN IF NOT EXISTS mentions UUID[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS status community_post_status DEFAULT 'active';

-- ─── Search index ────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_community_posts_type ON community_posts(community_type, status);
CREATE INDEX IF NOT EXISTS idx_community_posts_topic ON community_posts(topic);
CREATE INDEX IF NOT EXISTS idx_community_posts_tags ON community_posts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_community_posts_search ON community_posts
  USING GIN(to_tsvector('turkish', coalesce(title, '') || ' ' || coalesce(content, '') || ' ' || coalesce(topic, '')));

-- ─── Reaction count trigger ──────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION sync_community_reaction_counts()
RETURNS TRIGGER AS $$
DECLARE
  pid UUID;
BEGIN
  pid := COALESCE(NEW.post_id, OLD.post_id);
  UPDATE community_posts SET
    reactions_summary = (
      SELECT COALESCE(jsonb_object_agg(reaction_type, cnt), '{"like":0,"support":0,"helpful":0,"celebrate":0}'::jsonb)
      FROM (
        SELECT reaction_type::text, COUNT(*)::int AS cnt
        FROM community_reactions WHERE post_id = pid
        GROUP BY reaction_type
      ) sub
    ),
    likes_count = (SELECT COUNT(*) FROM community_reactions WHERE post_id = pid AND reaction_type = 'like')
  WHERE id = pid;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_community_reactions ON community_reactions;
CREATE TRIGGER trg_community_reactions
  AFTER INSERT OR DELETE ON community_reactions
  FOR EACH ROW EXECUTE FUNCTION sync_community_reaction_counts();

CREATE OR REPLACE FUNCTION sync_community_saves_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_posts SET saves_count = saves_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_posts SET saves_count = GREATEST(0, saves_count - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_community_saves ON community_saved_posts;
CREATE TRIGGER trg_community_saves
  AFTER INSERT OR DELETE ON community_saved_posts
  FOR EACH ROW EXECUTE FUNCTION sync_community_saves_count();

-- ─── Notification on comment ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION notify_post_comment()
RETURNS TRIGGER AS $$
DECLARE
  post_owner UUID;
  post_title TEXT;
BEGIN
  SELECT user_id, title INTO post_owner, post_title FROM community_posts WHERE id = NEW.post_id;
  IF post_owner IS NOT NULL AND post_owner != NEW.user_id THEN
    INSERT INTO notifications (user_id, title, body, type, data)
    VALUES (
      post_owner,
      'Yeni yanıt',
      'Gönderinize yeni bir yanıt geldi',
      'community_reply',
      jsonb_build_object('post_id', NEW.post_id, 'comment_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_comment ON comments;
CREATE TRIGGER trg_notify_comment
  AFTER INSERT ON comments FOR EACH ROW EXECUTE FUNCTION notify_post_comment();

-- ─── Role helpers ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION user_community_type()
RETURNS community_type AS $$
  SELECT CASE (SELECT role FROM profiles WHERE id = auth.uid())
    WHEN 'parent' THEN 'parent'::community_type
    WHEN 'therapist' THEN 'therapist'::community_type
    ELSE NULL
  END;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION can_access_community()
RETURNS BOOLEAN AS $$
  SELECT (SELECT role FROM profiles WHERE id = auth.uid()) IN ('parent', 'therapist', 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ─── Safe post creation RPC ──────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION create_community_post(
  p_title TEXT,
  p_content TEXT,
  p_post_type community_post_type DEFAULT 'text',
  p_topic TEXT DEFAULT NULL,
  p_tags TEXT[] DEFAULT '{}',
  p_image_url TEXT DEFAULT NULL,
  p_exercise_id UUID DEFAULT NULL
)
RETURNS community_posts AS $$
DECLARE
  v_type community_type;
  v_role user_role;
  v_post community_posts;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT role INTO v_role FROM profiles WHERE id = auth.uid();
  IF v_role = 'adult' THEN RAISE EXCEPTION 'Adults cannot access community'; END IF;
  IF v_role NOT IN ('parent', 'therapist') THEN RAISE EXCEPTION 'Community access denied'; END IF;

  v_type := CASE v_role WHEN 'parent' THEN 'parent'::community_type ELSE 'therapist'::community_type END;

  -- Safety: block child profile references in content
  IF p_content ~* '(child_id|child profile|çocuk profil)' THEN
    RAISE EXCEPTION 'Do not share child profile data in community posts';
  END IF;

  IF p_post_type = 'exercise_share' AND v_type != 'therapist' THEN
    RAISE EXCEPTION 'Only therapists can share exercises';
  END IF;

  INSERT INTO community_posts (
    user_id, title, content, category, community_type, post_type,
    topic, tags, image_url, exercise_id, status
  ) VALUES (
    auth.uid(), p_title, p_content,
    v_type::text, v_type, p_post_type,
    p_topic, p_tags, p_image_url, p_exercise_id, 'active'
  )
  RETURNING * INTO v_post;

  RETURN v_post;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Report content ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION report_community_content(
  p_target_type TEXT,
  p_target_id UUID,
  p_reason community_report_reason,
  p_details TEXT DEFAULT NULL
)
RETURNS community_reports AS $$
DECLARE
  v_report community_reports;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  INSERT INTO community_reports (reporter_id, target_type, target_id, reason, details)
  VALUES (auth.uid(), p_target_type, p_target_id, p_reason, p_details)
  RETURNING * INTO v_report;

  INSERT INTO content_flags (reporter_id, target_type, target_id, reason, details)
  VALUES (auth.uid(), p_target_type::moderation_target, p_target_id, p_reason::text, p_details);

  IF p_target_type = 'post' THEN
    UPDATE community_posts SET status = 'flagged' WHERE id = p_target_id AND status = 'active';
  END IF;

  RETURN v_report;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Search ──────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION search_community_posts(
  p_query TEXT,
  p_community_type community_type,
  p_topic TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 30
)
RETURNS SETOF community_posts AS $$
BEGIN
  RETURN QUERY
  SELECT cp.*
  FROM community_posts cp
  WHERE cp.community_type = p_community_type
    AND cp.status = 'active'
    AND (p_topic IS NULL OR cp.topic = p_topic)
    AND (
      p_query IS NULL OR p_query = ''
      OR to_tsvector('turkish', coalesce(cp.title,'') || ' ' || coalesce(cp.content,'') || ' ' || coalesce(cp.topic,''))
         @@ plainto_tsquery('turkish', p_query)
      OR p_query = ANY(cp.tags)
    )
  ORDER BY cp.is_pinned DESC, cp.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ─── Toggle reaction ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION toggle_community_reaction(
  p_post_id UUID,
  p_reaction community_reaction_type DEFAULT 'like'
)
RETURNS BOOLEAN AS $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM community_reactions
    WHERE post_id = p_post_id AND user_id = auth.uid() AND reaction_type = p_reaction
  ) INTO v_exists;

  IF v_exists THEN
    DELETE FROM community_reactions
    WHERE post_id = p_post_id AND user_id = auth.uid() AND reaction_type = p_reaction;
    RETURN FALSE;
  ELSE
    INSERT INTO community_reactions (post_id, user_id, reaction_type)
    VALUES (p_post_id, auth.uid(), p_reaction);
    -- Notify post owner
    INSERT INTO notifications (user_id, title, body, type, data)
    SELECT cp.user_id, 'Yeni tepki', 'Gönderinize tepki verildi', 'community_reaction',
      jsonb_build_object('post_id', p_post_id, 'reaction', p_reaction::text)
    FROM community_posts cp
    WHERE cp.id = p_post_id AND cp.user_id != auth.uid();
    RETURN TRUE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Toggle save ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION toggle_save_community_post(p_post_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM community_saved_posts WHERE post_id = p_post_id AND user_id = auth.uid()) THEN
    DELETE FROM community_saved_posts WHERE post_id = p_post_id AND user_id = auth.uid();
    RETURN FALSE;
  ELSE
    INSERT INTO community_saved_posts (post_id, user_id) VALUES (p_post_id, auth.uid());
    RETURN TRUE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Award verified therapist badge on approval ──────────────────────────────

CREATE OR REPLACE FUNCTION award_verified_therapist_badge()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.verification_status = 'approved' AND (OLD.verification_status IS DISTINCT FROM 'approved') THEN
    INSERT INTO community_badges (user_id, badge_type, community_type)
    VALUES (NEW.id, 'verified_therapist', 'therapist')
    ON CONFLICT (user_id, badge_type) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_therapist_badge ON therapists;
CREATE TRIGGER trg_therapist_badge
  AFTER UPDATE ON therapists FOR EACH ROW EXECUTE FUNCTION award_verified_therapist_badge();

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE community_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_comment_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_saved_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_badges ENABLE ROW LEVEL SECURITY;

-- Drop old permissive policies
DROP POLICY IF EXISTS "Anyone can view posts" ON community_posts;
DROP POLICY IF EXISTS "Users can create posts" ON community_posts;

-- Community posts: role-scoped read/write
CREATE POLICY "Community members read posts" ON community_posts
  FOR SELECT USING (
    status != 'removed'
    AND (is_admin() OR community_type = user_community_type())
  );

CREATE POLICY "Community members create posts" ON community_posts
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND community_type = user_community_type()
    AND (SELECT role FROM profiles WHERE id = auth.uid()) != 'adult'
  );

CREATE POLICY "Authors update own posts" ON community_posts
  FOR UPDATE USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Authors delete own posts" ON community_posts
  FOR DELETE USING (user_id = auth.uid() OR is_admin());

-- Reactions
CREATE POLICY "Members manage reactions" ON community_reactions
  FOR ALL USING (user_id = auth.uid() AND can_access_community());

CREATE POLICY "Members read reactions" ON community_reactions
  FOR SELECT USING (can_access_community() OR is_admin());

-- Saves
CREATE POLICY "Members manage saves" ON community_saved_posts
  FOR ALL USING (user_id = auth.uid() AND can_access_community());

-- Reports
CREATE POLICY "Members create reports" ON community_reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Members read own reports" ON community_reports
  FOR SELECT USING (reporter_id = auth.uid() OR is_admin());
CREATE POLICY "Admins manage reports" ON community_reports
  FOR ALL USING (is_admin());

-- Badges public read within community
CREATE POLICY "Anyone read badges" ON community_badges FOR SELECT USING (TRUE);
CREATE POLICY "System inserts badges" ON community_badges FOR INSERT WITH CHECK (is_admin() OR auth.uid() = user_id);

-- Comments scoped by post community type
DROP POLICY IF EXISTS "Anyone can view comments" ON comments;
DROP POLICY IF EXISTS "Users can create comments" ON comments;
CREATE POLICY "Community members read comments" ON comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM community_posts cp
      WHERE cp.id = post_id AND cp.status != 'removed'
      AND (is_admin() OR cp.community_type = user_community_type())
    )
  );

CREATE POLICY "Community members comment" ON comments
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM community_posts cp
      WHERE cp.id = post_id AND cp.community_type = user_community_type()
    )
  );
