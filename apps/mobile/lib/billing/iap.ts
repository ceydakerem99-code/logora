/**
 * Mobile IAP abstraction — Apple App Store & Google Play Billing.
 * Wire to expo-in-app-purchases or RevenueCat in production.
 */
import { Platform } from 'react-native';
import type { BillingPeriod, SubscriptionTier } from '@logora/shared/billing';

export interface PurchaseProduct {
  productId: string;
  tier: SubscriptionTier;
  period: BillingPeriod;
  price: string;
  priceAmount: number;
  currency: string;
}

const PRODUCT_IDS: Record<string, { tier: SubscriptionTier; period: BillingPeriod }> = {
  'logora.adult.premium.monthly': { tier: 'adult_premium', period: 'monthly' },
  'logora.adult.premium.yearly': { tier: 'adult_premium', period: 'yearly' },
  'logora.family.monthly': { tier: 'family_plan', period: 'monthly' },
  'logora.family.yearly': { tier: 'family_plan', period: 'yearly' },
  'logora.therapist.pro.monthly': { tier: 'therapist_license', period: 'monthly' },
  'logora.therapist.pro.yearly': { tier: 'therapist_license', period: 'yearly' },
};

export async function getAvailableProducts(tier: SubscriptionTier): Promise<PurchaseProduct[]> {
  const prefix =
    tier === 'adult_premium'
      ? 'logora.adult.premium'
      : tier === 'family_plan'
        ? 'logora.family'
        : 'logora.therapist.pro';

  return Object.entries(PRODUCT_IDS)
    .filter(([id]) => id.startsWith(prefix))
    .map(([productId, meta]) => ({
      productId,
      tier: meta.tier,
      period: meta.period,
      price: meta.period === 'monthly' ? '₺149/ay' : '₺1490/yıl',
      priceAmount: meta.period === 'monthly' ? 149 : 1490,
      currency: 'TRY',
    }));
}

export async function purchaseSubscription(productId: string): Promise<{ success: boolean; receipt?: string }> {
  // Production: call StoreKit / Play Billing via native module
  if (__DEV__) {
    console.info(`[IAP ${Platform.OS}] Simulated purchase: ${productId}`);
    return { success: true, receipt: `dev-receipt-${productId}-${Date.now()}` };
  }
  return { success: false };
}

export async function restorePurchases(): Promise<{ restored: boolean; productIds: string[] }> {
  if (__DEV__) {
    return { restored: false, productIds: [] };
  }
  return { restored: false, productIds: [] };
}

export function getProductId(tier: SubscriptionTier, period: BillingPeriod): string {
  const entry = Object.entries(PRODUCT_IDS).find(
    ([, v]) => v.tier === tier && v.period === period,
  );
  return entry?.[0] ?? `logora.${tier}.${period}`;
}
