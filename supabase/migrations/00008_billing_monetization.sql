-- Logora Subscription & Monetization System
-- B2C (adult_premium, family_plan), B2B (therapist_license, clinic), sponsors, revenue analytics

-- ─── Enums ───────────────────────────────────────────────────────────────────

CREATE TYPE billing_provider AS ENUM ('stripe', 'apple', 'google', 'manual');
CREATE TYPE billing_period AS ENUM ('monthly', 'yearly');
CREATE TYPE sponsor_claim_status AS ENUM (
  'pending_parent',
  'approved',
  'rejected',
  'fulfilled',
  'cancelled'
);

-- ─── Plan catalog (admin-configurable pricing) ───────────────────────────────

CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier subscription_tier NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price_monthly NUMERIC(10,2) NOT NULL DEFAULT 0,
  price_yearly NUMERIC(10,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'TRY',
  trial_days INTEGER NOT NULL DEFAULT 7,
  max_child_profiles INTEGER,
  max_patient_slots INTEGER,
  max_therapist_seats INTEGER,
  features JSONB NOT NULL DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO subscription_plans (tier, name, description, price_monthly, price_yearly, max_child_profiles, max_patient_slots, max_therapist_seats, features, sort_order) VALUES
  ('adult_premium', 'Premium Bireysel', 'Tam terapi erişimi, sınırsız seans, gelişmiş analitik', 149.00, 1490.00, NULL, NULL, NULL,
   '["full_therapy","unlimited_sessions","advanced_analytics","full_voice_archive","advanced_simulations","premium_challenges","advanced_reports"]', 2),
  ('family_plan', 'Aile Planı', 'Çoklu çocuk profili, tam dünyalar, terapist bağlantısı', 199.00, 1990.00, 5, NULL, NULL,
   '["multiple_children","full_kids_worlds","full_rewards","full_reports","therapist_connection","advanced_parent_dashboard","full_kids_games"]', 3),
  ('therapist_license', 'Terapist Pro', 'Sınırsız hasta, özel egzersiz, raporlar, dışa aktarma', 499.00, 4990.00, NULL, 999, NULL,
   '["unlimited_patients","advanced_analytics","custom_exercise_builder","therapist_reports","export_tools","patient_management"]', 4),
  ('clinic', 'Klinik Planı', 'Çoklu terapist, klinik yönetimi, merkezi analitik', 1499.00, 14990.00, NULL, NULL, 10,
   '["clinic_management","therapist_seats","centralized_analytics","clinic_reports","multi_therapist"]', 5)
ON CONFLICT (tier) DO NOTHING;

-- ─── Extend subscriptions ────────────────────────────────────────────────────

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS billing_period billing_period DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS provider billing_provider DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS provider_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS provider_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS current_period_start TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS price_yearly NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'TRY',
  ADD COLUMN IF NOT EXISTS clinic_org_id UUID,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_provider ON subscriptions(provider, provider_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_period_end ON subscriptions(current_period_end);

-- Upsert target for payment provider webhooks
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_provider_sub
  ON subscriptions(provider_subscription_id)
  WHERE provider_subscription_id IS NOT NULL;

-- ─── Subscription lifecycle events ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS subscription_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  provider billing_provider,
  provider_event_id TEXT,
  payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscription_events_user ON subscription_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscription_events_sub ON subscription_events(subscription_id, created_at DESC);

-- ─── Discount codes (admin) ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  tier subscription_tier,
  percent_off NUMERIC(5,2),
  amount_off NUMERIC(10,2),
  max_redemptions INTEGER,
  redemption_count INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Clinic organizations & therapist seats ──────────────────────────────────

CREATE TABLE IF NOT EXISTS clinic_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_user_id UUID NOT NULL REFERENCES profiles(id),
  subscription_id UUID REFERENCES subscriptions(id),
  max_seats INTEGER NOT NULL DEFAULT 5,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinic_therapist_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES clinic_organizations(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'therapist' CHECK (role IN ('owner', 'admin', 'therapist')),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  UNIQUE(clinic_id, therapist_user_id)
);

-- ─── Sponsor reward claims (parent approval) ─────────────────────────────────

CREATE TABLE IF NOT EXISTS sponsor_reward_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  parent_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES sponsor_rewards(id),
  campaign_id UUID REFERENCES sponsor_campaigns(id),
  coins_spent INTEGER NOT NULL DEFAULT 0,
  status sponsor_claim_status NOT NULL DEFAULT 'pending_parent',
  parent_note TEXT,
  shipping_info JSONB DEFAULT '{}',
  fulfilled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsor_claims_parent ON sponsor_reward_claims(parent_id, status);
CREATE INDEX IF NOT EXISTS idx_sponsor_claims_child ON sponsor_reward_claims(child_id);

-- Extend sponsor campaigns for performance tracking
ALTER TABLE sponsor_campaigns
  ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS claims_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS requires_premium BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS min_level INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS min_progress_pct INTEGER DEFAULT 0;

-- ─── Daily revenue metrics (admin analytics) ─────────────────────────────────

CREATE TABLE IF NOT EXISTS revenue_metrics_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_date DATE NOT NULL UNIQUE,
  mrr NUMERIC(12,2) DEFAULT 0,
  arr NUMERIC(12,2) DEFAULT 0,
  active_subscriptions INTEGER DEFAULT 0,
  new_subscriptions INTEGER DEFAULT 0,
  cancelled_subscriptions INTEGER DEFAULT 0,
  trial_starts INTEGER DEFAULT 0,
  trial_conversions INTEGER DEFAULT 0,
  b2c_count INTEGER DEFAULT 0,
  b2b_count INTEGER DEFAULT 0,
  sponsor_redemptions INTEGER DEFAULT 0,
  computed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Extend reward redemptions for approval flow
ALTER TABLE reward_redemptions
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled'));

-- ─── Coin purchase guard (coins are NEVER purchasable) ───────────────────────

COMMENT ON COLUMN child_profiles.coins IS 'Earned-only via progress. Never purchasable with real money.';

-- ─── Helper: active subscription for user ────────────────────────────────────

CREATE OR REPLACE FUNCTION get_active_subscription(p_user_id UUID)
RETURNS subscriptions AS $$
  SELECT s.*
  FROM subscriptions s
  WHERE s.user_id = p_user_id
    AND s.status IN ('active', 'trial')
    AND (s.ends_at IS NULL OR s.ends_at > NOW())
    AND (s.current_period_end IS NULL OR s.current_period_end > NOW())
  ORDER BY
    CASE s.status WHEN 'active' THEN 0 WHEN 'trial' THEN 1 ELSE 2 END,
    s.created_at DESC
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ─── Start 7-day trial (adults & families only) ──────────────────────────────

CREATE OR REPLACE FUNCTION start_premium_trial(
  p_tier subscription_tier,
  p_billing_period billing_period DEFAULT 'monthly'
)
RETURNS subscriptions AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_role user_role;
  v_existing subscriptions;
  v_plan subscription_plans;
  v_trial_end TIMESTAMPTZ;
  v_sub subscriptions;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT role INTO v_role FROM profiles WHERE id = v_user_id;

  IF p_tier = 'adult_premium' AND v_role != 'adult' THEN
    RAISE EXCEPTION 'Premium trial only for adult accounts';
  END IF;
  IF p_tier = 'family_plan' AND v_role != 'parent' THEN
    RAISE EXCEPTION 'Family trial only for parent accounts';
  END IF;
  IF p_tier IN ('therapist_license', 'clinic') THEN
    RAISE EXCEPTION 'B2B plans require web checkout';
  END IF;

  SELECT * INTO v_existing FROM get_active_subscription(v_user_id);
  IF v_existing.id IS NOT NULL THEN
    RAISE EXCEPTION 'Active subscription already exists';
  END IF;

  IF EXISTS (
    SELECT 1 FROM subscription_events
    WHERE user_id = v_user_id AND event_type = 'trial_used'
  ) THEN
    RAISE EXCEPTION 'Trial already used';
  END IF;

  SELECT * INTO v_plan FROM subscription_plans WHERE tier = p_tier AND is_active = TRUE;
  IF v_plan.id IS NULL THEN
    RAISE EXCEPTION 'Plan not found';
  END IF;

  v_trial_end := NOW() + (v_plan.trial_days || ' days')::INTERVAL;

  INSERT INTO subscriptions (
    user_id, tier, status, billing_period, provider,
    price_monthly, price_yearly, currency,
    trial_ends_at, current_period_start, current_period_end, starts_at, ends_at
  ) VALUES (
    v_user_id, p_tier, 'trial', p_billing_period, 'manual',
    v_plan.price_monthly, v_plan.price_yearly, v_plan.currency,
    v_trial_end, NOW(), v_trial_end, NOW(), v_trial_end
  )
  RETURNING * INTO v_sub;

  INSERT INTO subscription_events (subscription_id, user_id, event_type, payload)
  VALUES (v_sub.id, v_user_id, 'trial_started', jsonb_build_object('tier', p_tier, 'ends_at', v_trial_end));

  INSERT INTO subscription_events (user_id, event_type, payload)
  VALUES (v_user_id, 'trial_used', jsonb_build_object('tier', p_tier));

  RETURN v_sub;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Claim sponsor reward (coins + parent approval) ──────────────────────────

CREATE OR REPLACE FUNCTION claim_sponsor_reward(
  p_child_id UUID,
  p_reward_id UUID
)
RETURNS sponsor_reward_claims AS $$
DECLARE
  v_parent_id UUID := auth.uid();
  v_child child_profiles;
  v_reward sponsor_rewards;
  v_campaign sponsor_campaigns;
  v_claim sponsor_reward_claims;
BEGIN
  IF v_parent_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT * INTO v_child FROM child_profiles WHERE id = p_child_id AND parent_id = v_parent_id;
  IF v_child.id IS NULL THEN RAISE EXCEPTION 'Child not found'; END IF;

  SELECT * INTO v_reward FROM sponsor_rewards WHERE id = p_reward_id AND is_active = TRUE;
  IF v_reward.id IS NULL THEN RAISE EXCEPTION 'Reward not found'; END IF;
  IF v_reward.stock <= 0 THEN RAISE EXCEPTION 'Out of stock'; END IF;

  IF v_child.coins < v_reward.coin_cost THEN
    RAISE EXCEPTION 'Insufficient coins';
  END IF;

  IF v_reward.campaign_id IS NOT NULL THEN
    SELECT * INTO v_campaign FROM sponsor_campaigns WHERE id = v_reward.campaign_id AND is_active = TRUE;
    IF v_campaign.id IS NULL OR (v_campaign.ends_at IS NOT NULL AND v_campaign.ends_at < NOW()) THEN
      RAISE EXCEPTION 'Campaign not active';
    END IF;
  END IF;

  UPDATE child_profiles SET coins = coins - v_reward.coin_cost WHERE id = p_child_id;
  UPDATE sponsor_rewards SET stock = stock - 1 WHERE id = p_reward_id;
  IF v_reward.campaign_id IS NOT NULL THEN
    UPDATE sponsor_campaigns SET redemptions_count = redemptions_count + 1, claims_count = claims_count + 1
    WHERE id = v_reward.campaign_id;
  END IF;

  INSERT INTO sponsor_reward_claims (child_id, parent_id, reward_id, campaign_id, coins_spent, status)
  VALUES (p_child_id, v_parent_id, p_reward_id, v_reward.campaign_id, v_reward.coin_cost, 'pending_parent')
  RETURNING * INTO v_claim;

  INSERT INTO reward_redemptions (user_id, child_id, reward_id, status)
  VALUES (v_parent_id, p_child_id, p_reward_id, 'pending');

  RETURN v_claim;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Parent approve/reject sponsor claim ─────────────────────────────────────

CREATE OR REPLACE FUNCTION resolve_sponsor_claim(
  p_claim_id UUID,
  p_approve BOOLEAN,
  p_note TEXT DEFAULT NULL
)
RETURNS sponsor_reward_claims AS $$
DECLARE
  v_parent_id UUID := auth.uid();
  v_claim sponsor_reward_claims;
BEGIN
  SELECT * INTO v_claim FROM sponsor_reward_claims WHERE id = p_claim_id AND parent_id = v_parent_id;
  IF v_claim.id IS NULL THEN RAISE EXCEPTION 'Claim not found'; END IF;
  IF v_claim.status != 'pending_parent' THEN RAISE EXCEPTION 'Claim already resolved'; END IF;

  UPDATE sponsor_reward_claims SET
    status = CASE WHEN p_approve THEN 'approved'::sponsor_claim_status ELSE 'rejected'::sponsor_claim_status END,
    parent_note = p_note,
    updated_at = NOW()
  WHERE id = p_claim_id
  RETURNING * INTO v_claim;

  UPDATE reward_redemptions SET status = CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END
  WHERE id = (
    SELECT id FROM reward_redemptions
    WHERE child_id = v_claim.child_id AND reward_id = v_claim.reward_id
    ORDER BY redeemed_at DESC LIMIT 1
  );

  IF NOT p_approve THEN
    UPDATE child_profiles SET coins = coins + v_claim.coins_spent WHERE id = v_claim.child_id;
    UPDATE sponsor_rewards SET stock = stock + 1 WHERE id = v_claim.reward_id;
  END IF;

  RETURN v_claim;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── Compute daily revenue snapshot (admin/cron) ─────────────────────────────

CREATE OR REPLACE FUNCTION compute_revenue_metrics(p_date DATE DEFAULT CURRENT_DATE)
RETURNS revenue_metrics_daily AS $$
DECLARE
  v_mrr NUMERIC(12,2);
  v_active INTEGER;
  v_new INTEGER;
  v_cancelled INTEGER;
  v_trials INTEGER;
  v_conversions INTEGER;
  v_b2c INTEGER;
  v_b2b INTEGER;
  v_row revenue_metrics_daily;
BEGIN
  SELECT COALESCE(SUM(
    CASE billing_period WHEN 'yearly' THEN COALESCE(price_yearly, price_monthly * 12) / 12 ELSE COALESCE(price_monthly, 0) END
  ), 0), COUNT(*)
  INTO v_mrr, v_active
  FROM subscriptions
  WHERE status IN ('active', 'trial')
    AND (current_period_end IS NULL OR current_period_end > p_date);

  SELECT COUNT(*) INTO v_new FROM subscription_events
  WHERE event_type IN ('subscription_created', 'trial_started')
    AND created_at::DATE = p_date;

  SELECT COUNT(*) INTO v_cancelled FROM subscription_events
  WHERE event_type = 'subscription_cancelled' AND created_at::DATE = p_date;

  SELECT COUNT(*) INTO v_trials FROM subscription_events
  WHERE event_type = 'trial_started' AND created_at::DATE = p_date;

  SELECT COUNT(*) INTO v_conversions FROM subscription_events
  WHERE event_type = 'trial_converted' AND created_at::DATE = p_date;

  SELECT COUNT(*) INTO v_b2c FROM subscriptions
  WHERE status IN ('active','trial') AND tier IN ('adult_premium','family_plan');

  SELECT COUNT(*) INTO v_b2b FROM subscriptions
  WHERE status IN ('active','trial') AND tier IN ('therapist_license','clinic');

  INSERT INTO revenue_metrics_daily (
    metric_date, mrr, arr, active_subscriptions, new_subscriptions,
    cancelled_subscriptions, trial_starts, trial_conversions,
    b2c_count, b2b_count, sponsor_redemptions, computed_at
  ) VALUES (
    p_date, v_mrr, v_mrr * 12, v_active, v_new, v_cancelled,
    v_trials, v_conversions, v_b2c, v_b2b,
    (SELECT COUNT(*) FROM sponsor_reward_claims WHERE created_at::DATE = p_date),
    NOW()
  )
  ON CONFLICT (metric_date) DO UPDATE SET
    mrr = EXCLUDED.mrr,
    arr = EXCLUDED.arr,
    active_subscriptions = EXCLUDED.active_subscriptions,
    new_subscriptions = EXCLUDED.new_subscriptions,
    cancelled_subscriptions = EXCLUDED.cancelled_subscriptions,
    trial_starts = EXCLUDED.trial_starts,
    trial_conversions = EXCLUDED.trial_conversions,
    b2c_count = EXCLUDED.b2c_count,
    b2b_count = EXCLUDED.b2b_count,
    sponsor_redemptions = EXCLUDED.sponsor_redemptions,
    computed_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_therapist_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsor_reward_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_metrics_daily ENABLE ROW LEVEL SECURITY;

-- Users read own subscription
CREATE POLICY "Users read own subscription" ON subscriptions
  FOR SELECT USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Users update own subscription cancel flag" ON subscriptions
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Public read active plans
CREATE POLICY "Anyone reads active plans" ON subscription_plans
  FOR SELECT USING (is_active = TRUE OR is_admin());

CREATE POLICY "Admins manage plans" ON subscription_plans
  FOR ALL USING (is_admin());

-- Subscription events
CREATE POLICY "Users read own sub events" ON subscription_events
  FOR SELECT USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Admins manage sub events" ON subscription_events
  FOR ALL USING (is_admin());

-- Sponsor claims
CREATE POLICY "Parents manage own claims" ON sponsor_reward_claims
  FOR ALL USING (parent_id = auth.uid() OR is_admin());

CREATE POLICY "Admins manage discounts" ON discount_codes FOR ALL USING (is_admin());
CREATE POLICY "Admins manage clinics" ON clinic_organizations FOR ALL USING (is_admin());
CREATE POLICY "Clinic owners read org" ON clinic_organizations
  FOR SELECT USING (owner_user_id = auth.uid() OR is_admin());
CREATE POLICY "Clinic members read seats" ON clinic_therapist_seats
  FOR SELECT USING (
    therapist_user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM clinic_organizations c WHERE c.id = clinic_id AND c.owner_user_id = auth.uid())
    OR is_admin()
  );
CREATE POLICY "Admins manage revenue metrics" ON revenue_metrics_daily FOR ALL USING (is_admin());
CREATE POLICY "Admins read revenue metrics" ON revenue_metrics_daily FOR SELECT USING (is_admin());

-- Parents & children can read active sponsor rewards (already public in 00005)
CREATE POLICY "Users read active campaigns" ON sponsor_campaigns
  FOR SELECT USING (is_active = TRUE OR is_admin());
