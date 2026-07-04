import type { RevenueMetrics } from './types';

export interface RevenueMetricsInput {
  mrr: number;
  activeSubscriptions: number;
  newSubscriptions: number;
  cancelledSubscriptions: number;
  trialStarts: number;
  trialConversions: number;
  b2cCount: number;
  b2bCount: number;
  avgRevenuePerUser?: number;
  avgCustomerLifetimeMonths?: number;
}

export function computeRevenueMetrics(input: RevenueMetricsInput): RevenueMetrics {
  const {
    mrr,
    activeSubscriptions,
    newSubscriptions,
    cancelledSubscriptions,
    trialStarts,
    trialConversions,
    b2cCount,
    b2bCount,
    avgRevenuePerUser,
    avgCustomerLifetimeMonths = 12,
  } = input;

  const conversionRate = trialStarts > 0 ? trialConversions / trialStarts : 0;
  const churnRate =
    activeSubscriptions + cancelledSubscriptions > 0
      ? cancelledSubscriptions / (activeSubscriptions + cancelledSubscriptions)
      : 0;

  const arpu = avgRevenuePerUser ?? (activeSubscriptions > 0 ? mrr / activeSubscriptions : 0);
  const ltvEstimate = arpu * avgCustomerLifetimeMonths * (1 - churnRate);

  return {
    mrr,
    arr: mrr * 12,
    activeSubscriptions,
    newSubscriptions,
    cancelledSubscriptions,
    trialStarts,
    trialConversions,
    conversionRate: Math.round(conversionRate * 1000) / 10,
    churnRate: Math.round(churnRate * 1000) / 10,
    b2cCount,
    b2bCount,
    ltvEstimate: Math.round(ltvEstimate * 100) / 100,
  };
}

export function computeMrrFromSubscriptions(
  subs: Array<{
    status: string;
    tier: string;
    billing_period?: string;
    price_monthly?: number | null;
    price_yearly?: number | null;
  }>,
): number {
  return subs
    .filter((s) => s.status === 'active' || s.status === 'trial')
    .reduce((sum, s) => {
      if (s.billing_period === 'yearly') {
        const yearly = Number(s.price_yearly ?? 0) || Number(s.price_monthly ?? 0) * 12;
        return sum + yearly / 12;
      }
      return sum + Number(s.price_monthly ?? 0);
    }, 0);
}

export function retentionRate(activeNow: number, activePrevious: number): number {
  if (activePrevious <= 0) return activeNow > 0 ? 100 : 0;
  return Math.round((activeNow / activePrevious) * 1000) / 10;
}
