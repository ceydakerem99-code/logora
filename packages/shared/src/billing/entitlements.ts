import type { UserRole } from '../types/database';
import type {
  BillingFeature,
  EffectivePlanId,
  EntitlementSnapshot,
  SubscriptionRecord,
  UpgradePromptContext,
} from './types';
import {
  FEATURE_LABELS,
  PLAN_CATALOG,
  PREMIUM_KIDS_GAMES,
  PREMIUM_KIDS_WORLDS,
  getSuggestedTierForRole,
} from './plans';

function isSubscriptionActive(sub: SubscriptionRecord | null | undefined): boolean {
  if (!sub) return false;
  if (!['active', 'trial'].includes(sub.status)) return false;
  const now = Date.now();
  if (sub.ends_at && new Date(sub.ends_at).getTime() <= now) return false;
  if (sub.current_period_end && new Date(sub.current_period_end).getTime() <= now) return false;
  return true;
}

export function resolveEffectivePlanId(
  subscription: SubscriptionRecord | null | undefined,
): EffectivePlanId {
  if (!isSubscriptionActive(subscription)) return 'free';
  return subscription!.tier;
}

export function buildEntitlements(
  subscription: SubscriptionRecord | null | undefined,
  role: UserRole,
): EntitlementSnapshot {
  const planId = resolveEffectivePlanId(subscription);
  const plan = PLAN_CATALOG[planId] ?? PLAN_CATALOG.free;
  const isTrial = subscription?.status === 'trial' && isSubscriptionActive(subscription);

  return {
    planId,
    planName: plan.name,
    isPremium: planId !== 'free',
    isTrial,
    trialEndsAt: subscription?.trial_ends_at ?? null,
    features: new Set(plan.features),
    limits: plan.limits,
    subscription: isSubscriptionActive(subscription) ? subscription! : null,
  };
}

export function hasFeature(
  entitlements: EntitlementSnapshot,
  feature: BillingFeature,
): boolean {
  return entitlements.features.has(feature);
}

export function checkLimit(
  entitlements: EntitlementSnapshot,
  key: keyof EntitlementSnapshot['limits'],
  currentValue: number,
): { allowed: boolean; limit: number | null; remaining: number | null } {
  const limit = entitlements.limits[key];
  if (typeof limit !== 'number') {
    return { allowed: true, limit: null, remaining: null };
  }
  return {
    allowed: currentValue < limit,
    limit,
    remaining: Math.max(0, limit - currentValue),
  };
}

export function canAccessKidsWorld(
  entitlements: EntitlementSnapshot,
  worldId: string,
  worldIndex: number,
): boolean {
  if (hasFeature(entitlements, 'full_kids_worlds')) return true;
  const limit = entitlements.limits.kidsWorlds;
  if (limit == null) return true;
  if (PREMIUM_KIDS_WORLDS.includes(worldId)) return false;
  return worldIndex < limit;
}

export function canAccessKidsGame(
  entitlements: EntitlementSnapshot,
  gameId: string,
  gameIndex: number,
): boolean {
  if (hasFeature(entitlements, 'full_kids_games')) return true;
  const limit = entitlements.limits.kidsGames;
  if (limit == null) return true;
  if (PREMIUM_KIDS_GAMES.includes(gameId)) return false;
  return gameIndex < limit;
}

export function canAccessSponsorRewards(entitlements: EntitlementSnapshot): boolean {
  return hasFeature(entitlements, 'sponsor_rewards') || hasFeature(entitlements, 'full_rewards');
}

export function canAccessPremiumRewardIsland(entitlements: EntitlementSnapshot): boolean {
  return hasFeature(entitlements, 'premium_reward_island') || hasFeature(entitlements, 'full_rewards');
}

export function buildUpgradePrompt(
  feature: BillingFeature,
  role: UserRole,
): UpgradePromptContext {
  const suggestedTier = getSuggestedTierForRole(role) as UpgradePromptContext['suggestedTier'];
  const plan = PLAN_CATALOG[suggestedTier];
  return {
    feature,
    title: 'Premium özellik',
    message: `${FEATURE_LABELS[feature]} ${plan.name} ile açılır. Coin satın alma yok — sadece ilerleme!`,
    suggestedTier,
  };
}

export function getTrialEligible(role: UserRole): boolean {
  return role === 'adult' || role === 'parent';
}

export function formatPrice(amount: number, currency = 'TRY', period?: 'monthly' | 'yearly'): string {
  const formatted = new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
  if (period === 'monthly') return `${formatted}/ay`;
  if (period === 'yearly') return `${formatted}/yıl`;
  return formatted;
}

export function daysUntilTrialEnd(trialEndsAt: string | null): number | null {
  if (!trialEndsAt) return null;
  const diff = new Date(trialEndsAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
