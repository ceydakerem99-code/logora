import type { SubscriptionTier, SubscriptionStatus, UserRole } from '../types/database';

export type EffectivePlanId = 'free' | SubscriptionTier;
export type BillingProvider = 'stripe' | 'apple' | 'google' | 'manual';
export type BillingPeriod = 'monthly' | 'yearly';
export type SponsorClaimStatus = 'pending_parent' | 'approved' | 'rejected' | 'fulfilled' | 'cancelled';

export type BillingFeature =
  | 'full_therapy'
  | 'unlimited_sessions'
  | 'advanced_analytics'
  | 'full_voice_archive'
  | 'advanced_simulations'
  | 'premium_challenges'
  | 'advanced_reports'
  | 'multiple_children'
  | 'full_kids_worlds'
  | 'full_kids_games'
  | 'full_rewards'
  | 'full_reports'
  | 'therapist_connection'
  | 'advanced_parent_dashboard'
  | 'premium_reward_island'
  | 'sponsor_rewards'
  | 'unlimited_patients'
  | 'custom_exercise_builder'
  | 'therapist_reports'
  | 'export_tools'
  | 'patient_management'
  | 'clinic_management'
  | 'therapist_seats'
  | 'centralized_analytics'
  | 'clinic_reports'
  | 'multi_therapist';

export interface PlanLimits {
  dailySessions: number | null;
  voiceHistoryDays: number | null;
  childProfiles: number | null;
  patientSlots: number | null;
  therapistSeats: number | null;
  kidsWorlds: number | null;
  kidsGames: number | null;
  analyticsDepth: 'basic' | 'standard' | 'advanced';
}

export interface PlanDefinition {
  id: EffectivePlanId;
  name: string;
  description: string;
  audience: UserRole[];
  b2b: boolean;
  features: BillingFeature[];
  limits: PlanLimits;
  priceMonthly: number;
  priceYearly: number;
  trialDays: number;
  currency: string;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  billing_period: BillingPeriod;
  provider: BillingProvider;
  price_monthly: number | null;
  price_yearly: number | null;
  currency: string;
  seats: number;
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  cancelled_at: string | null;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
}

export interface EntitlementSnapshot {
  planId: EffectivePlanId;
  planName: string;
  isPremium: boolean;
  isTrial: boolean;
  trialEndsAt: string | null;
  features: Set<BillingFeature>;
  limits: PlanLimits;
  subscription: SubscriptionRecord | null;
}

export interface UpgradePromptContext {
  feature: BillingFeature;
  title: string;
  message: string;
  suggestedTier: SubscriptionTier;
}

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  activeSubscriptions: number;
  newSubscriptions: number;
  cancelledSubscriptions: number;
  trialStarts: number;
  trialConversions: number;
  conversionRate: number;
  churnRate: number;
  b2cCount: number;
  b2bCount: number;
  ltvEstimate: number;
}

export interface SponsorCampaignView {
  id: string;
  sponsor_id: string;
  title: string;
  description: string | null;
  campaign_type: string;
  coin_cost: number;
  stock: number;
  redemptions_count: number;
  claims_count: number;
  views_count: number;
  requires_premium: boolean;
  min_level: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}
