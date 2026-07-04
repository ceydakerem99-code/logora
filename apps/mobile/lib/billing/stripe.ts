/** Stripe checkout for web / deep-link fallback on mobile B2B */
import type { BillingPeriod, SubscriptionTier } from '@logora/shared/billing';

const WEB_BILLING_URL = process.env.EXPO_PUBLIC_WEB_BILLING_URL ?? 'https://logora.app/billing';

export function getStripeCheckoutUrl(
  tier: SubscriptionTier,
  period: BillingPeriod,
  userId: string,
): string {
  const params = new URLSearchParams({ tier, period, user_id: userId });
  return `${WEB_BILLING_URL}/checkout?${params.toString()}`;
}

export function getBillingPortalUrl(userId: string): string {
  return `${WEB_BILLING_URL}/portal?user_id=${userId}`;
}

export function isB2BPlan(tier: SubscriptionTier): boolean {
  return tier === 'therapist_license' || tier === 'clinic';
}
