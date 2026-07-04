import { supabase } from './supabase';
import {
  computeRevenueMetrics,
  computeMrrFromSubscriptions,
  PLAN_CATALOG,
  formatPrice,
  type BillingPeriod,
  type SubscriptionTier,
} from '@logora/shared/billing';

export async function fetchUserSubscription(userId: string) {
  const { data } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .in('status', ['active', 'trial'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function fetchSubscriptionPlans() {
  const { data } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data ?? [];
}

export async function fetchRevenueMetrics(days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [{ data: daily }, { data: subs }] = await Promise.all([
    supabase
      .from('revenue_metrics_daily')
      .select('*')
      .gte('metric_date', since.toISOString().slice(0, 10))
      .order('metric_date', { ascending: false }),
    supabase.from('subscriptions').select('*').in('status', ['active', 'trial']),
  ]);

  const mrr = computeMrrFromSubscriptions(subs ?? []);
  const latest = daily?.[0];

  return computeRevenueMetrics({
    mrr,
    activeSubscriptions: subs?.length ?? 0,
    newSubscriptions: latest?.new_subscriptions ?? 0,
    cancelledSubscriptions: latest?.cancelled_subscriptions ?? 0,
    trialStarts: latest?.trial_starts ?? 0,
    trialConversions: latest?.trial_conversions ?? 0,
    b2cCount: subs?.filter((s) => ['adult_premium', 'family_plan'].includes(s.tier)).length ?? 0,
    b2bCount: subs?.filter((s) => ['therapist_license', 'clinic'].includes(s.tier)).length ?? 0,
  });
}

export async function createStripeCheckoutSession(params: {
  userId: string;
  tier: SubscriptionTier;
  period: BillingPeriod;
  email: string;
}) {
  // Production: call Stripe API via edge function or API route
  const plan = PLAN_CATALOG[params.tier];
  const amount = params.period === 'monthly' ? plan.priceMonthly : plan.priceYearly;

  return {
    url: `/billing/success?tier=${params.tier}&period=${params.period}`,
    amount,
    currency: plan.currency,
    label: formatPrice(amount, plan.currency, params.period),
  };
}

export async function cancelUserSubscription(userId: string, subscriptionId: string) {
  const { error } = await supabase
    .from('subscriptions')
    .update({ cancel_at_period_end: true, cancelled_at: new Date().toISOString() })
    .eq('id', subscriptionId)
    .eq('user_id', userId);

  if (!error) {
    await supabase.from('subscription_events').insert({
      subscription_id: subscriptionId,
      user_id: userId,
      event_type: 'subscription_cancelled',
      payload: { cancel_at_period_end: true },
    });
  }
  return !error;
}

export async function adminUpdatePlanPrice(
  adminId: string,
  tier: SubscriptionTier,
  priceMonthly: number,
  priceYearly: number,
) {
  const { error } = await supabase
    .from('subscription_plans')
    .update({ price_monthly: priceMonthly, price_yearly: priceYearly, updated_at: new Date().toISOString() })
    .eq('tier', tier);

  if (!error) {
    await supabase.from('admin_audit_log').insert({
      admin_id: adminId,
      action: 'plan_price_update',
      entity_type: 'subscription_plan',
      details: { tier, price_monthly: priceMonthly, price_yearly: priceYearly },
    });
  }
  return !error;
}

export async function adminCreateDiscountCode(
  adminId: string,
  code: string,
  percentOff: number,
  tier?: SubscriptionTier,
) {
  const { error } = await supabase.from('discount_codes').insert({
    code: code.toUpperCase(),
    percent_off: percentOff,
    tier,
    created_by: adminId,
  });
  return !error;
}

export async function computeDailyRevenueSnapshot() {
  const { data, error } = await supabase.rpc('compute_revenue_metrics');
  return { data, error };
}

export async function fetchSponsorCampaigns(activeOnly = true) {
  let q = supabase.from('sponsor_campaigns').select('*, sponsors(name, logo_url)').order('created_at', { ascending: false });
  if (activeOnly) q = q.eq('is_active', true);
  const { data } = await q;
  return data ?? [];
}

export async function fetchSponsorRewardsFromDb(campaignId?: string) {
  let q = supabase.from('sponsor_rewards').select('*').eq('is_active', true);
  if (campaignId) q = q.eq('campaign_id', campaignId);
  const { data } = await q;
  return data ?? [];
}
