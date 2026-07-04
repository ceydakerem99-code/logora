import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { SubscriptionTier } from '@logora/shared/types/database';
import {
  buildEntitlements,
  PLAN_CATALOG,
  type BillingFeature,
  type BillingPeriod,
  type EntitlementSnapshot,
  type SubscriptionRecord,
  type UpgradePromptContext,
  buildUpgradePrompt,
  hasFeature,
  checkLimit,
  canAccessKidsWorld,
  canAccessKidsGame,
  canAccessSponsorRewards,
  getTrialEligible,
  daysUntilTrialEnd,
} from '@logora/shared/billing';
import { useAuthStore } from './authStore';

interface PlanRow {
  tier: SubscriptionTier;
  name: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  currency: string;
  trial_days: number;
  features: string[];
}

interface SubscriptionState {
  subscription: SubscriptionRecord | null;
  entitlements: EntitlementSnapshot | null;
  plans: PlanRow[];
  loading: boolean;
  trialUsed: boolean;
  error: string | null;

  load: () => Promise<void>;
  refreshEntitlements: () => void;
  startTrial: (tier: SubscriptionTier, period?: BillingPeriod) => Promise<boolean>;
  cancelSubscription: () => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  hasFeature: (feature: BillingFeature) => boolean;
  checkLimit: (key: keyof EntitlementSnapshot['limits'], current: number) => ReturnType<typeof checkLimit>;
  canAccessWorld: (worldId: string, index: number) => boolean;
  canAccessGame: (gameId: string, index: number) => boolean;
  canAccessSponsors: () => boolean;
  getUpgradePrompt: (feature: BillingFeature) => UpgradePromptContext | null;
  isTrialEligible: () => boolean;
  trialDaysLeft: () => number | null;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscription: null,
  entitlements: null,
  plans: [],
  loading: false,
  trialUsed: false,
  error: null,

  load: async () => {
    const profile = useAuthStore.getState().profile;
    if (!profile) return;

    set({ loading: true, error: null });
    try {
      const [subRes, plansRes, trialRes] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', profile.id)
          .in('status', ['active', 'trial'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from('subscription_plans').select('*').eq('is_active', true).order('sort_order'),
        supabase
          .from('subscription_events')
          .select('id')
          .eq('user_id', profile.id)
          .eq('event_type', 'trial_used')
          .limit(1),
      ]);

      const subscription = (subRes.data as SubscriptionRecord | null) ?? null;
      const entitlements = buildEntitlements(subscription, profile.role);

      set({
        subscription,
        entitlements,
        plans: (plansRes.data as PlanRow[]) ?? [],
        trialUsed: (trialRes.data?.length ?? 0) > 0,
        loading: false,
      });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Abonelik yüklenemedi',
        entitlements: buildEntitlements(null, useAuthStore.getState().profile?.role ?? 'adult'),
      });
    }
  },

  refreshEntitlements: () => {
    const { subscription } = get();
    const profile = useAuthStore.getState().profile;
    if (!profile) return;
    set({ entitlements: buildEntitlements(subscription, profile.role) });
  },

  startTrial: async (tier, period = 'monthly') => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.rpc('start_premium_trial', {
        p_tier: tier,
        p_billing_period: period,
      });
      if (error) throw error;
      set({
        subscription: data as SubscriptionRecord,
        trialUsed: true,
        loading: false,
      });
      get().refreshEntitlements();
      return true;
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : 'Deneme başlatılamadı' });
      return false;
    }
  },

  cancelSubscription: async () => {
    const { subscription } = get();
    if (!subscription) return false;

    const { error } = await supabase
      .from('subscriptions')
      .update({ cancel_at_period_end: true, cancelled_at: new Date().toISOString() })
      .eq('id', subscription.id);

    if (error) {
      set({ error: error.message });
      return false;
    }

    await supabase.from('subscription_events').insert({
      subscription_id: subscription.id,
      user_id: subscription.user_id,
      event_type: 'subscription_cancelled',
      payload: { cancel_at_period_end: true },
    });

    set({
      subscription: { ...subscription, cancel_at_period_end: true },
    });
    get().refreshEntitlements();
    return true;
  },

  restorePurchases: async () => {
    // Hook point for Apple/Google IAP restore — syncs via provider receipt validation
    await get().load();
    return get().subscription != null;
  },

  hasFeature: (feature) => {
    const ent = get().entitlements;
    return ent ? hasFeature(ent, feature) : false;
  },

  checkLimit: (key, current) => {
    const ent = get().entitlements;
    if (!ent) return { allowed: true, limit: null, remaining: null };
    return checkLimit(ent, key, current);
  },

  canAccessWorld: (worldId, index) => {
    const ent = get().entitlements;
    if (!ent) return index < 2;
    return canAccessKidsWorld(ent, worldId, index);
  },

  canAccessGame: (gameId, index) => {
    const ent = get().entitlements;
    if (!ent) return index < 4;
    return canAccessKidsGame(ent, gameId, index);
  },

  canAccessSponsors: () => {
    const ent = get().entitlements;
    return ent ? canAccessSponsorRewards(ent) : false;
  },

  getUpgradePrompt: (feature) => {
    const profile = useAuthStore.getState().profile;
    if (!profile || get().hasFeature(feature)) return null;
    return buildUpgradePrompt(feature, profile.role);
  },

  isTrialEligible: () => {
    const profile = useAuthStore.getState().profile;
    if (!profile) return false;
    return getTrialEligible(profile.role) && !get().trialUsed && !get().entitlements?.isPremium;
  },

  trialDaysLeft: () => daysUntilTrialEnd(get().entitlements?.trialEndsAt ?? null),
}));

export { PLAN_CATALOG };
