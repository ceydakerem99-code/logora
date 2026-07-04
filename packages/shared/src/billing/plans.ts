import type { UserRole } from '../types/database';
import type { BillingFeature, PlanDefinition, PlanLimits } from './types';

const FREE_LIMITS: PlanLimits = {
  dailySessions: 2,
  voiceHistoryDays: 7,
  childProfiles: 1,
  patientSlots: 3,
  therapistSeats: 1,
  kidsWorlds: 2,
  kidsGames: 4,
  analyticsDepth: 'basic',
};

const PREMIUM_ADULT_LIMITS: PlanLimits = {
  dailySessions: null,
  voiceHistoryDays: null,
  childProfiles: null,
  patientSlots: null,
  therapistSeats: null,
  kidsWorlds: null,
  kidsGames: null,
  analyticsDepth: 'advanced',
};

const FAMILY_LIMITS: PlanLimits = {
  ...PREMIUM_ADULT_LIMITS,
  childProfiles: 5,
};

const THERAPIST_LIMITS: PlanLimits = {
  dailySessions: null,
  voiceHistoryDays: null,
  childProfiles: null,
  patientSlots: 999,
  therapistSeats: 1,
  kidsWorlds: null,
  kidsGames: null,
  analyticsDepth: 'advanced',
};

const CLINIC_LIMITS: PlanLimits = {
  ...THERAPIST_LIMITS,
  therapistSeats: 10,
  patientSlots: null,
};

export const PLAN_CATALOG: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Ücretsiz',
    description: 'Temel Logora deneyimi — coin ile ilerleme, sınırlı içerik',
    audience: ['adult', 'parent'],
    b2b: false,
    features: [],
    limits: FREE_LIMITS,
    priceMonthly: 0,
    priceYearly: 0,
    trialDays: 0,
    currency: 'TRY',
  },
  adult_premium: {
    id: 'adult_premium',
    name: 'Premium Bireysel',
    description: 'Tam terapi, sınırsız seans, gelişmiş analitik ve simülasyonlar',
    audience: ['adult'],
    b2b: false,
    features: [
      'full_therapy',
      'unlimited_sessions',
      'advanced_analytics',
      'full_voice_archive',
      'advanced_simulations',
      'premium_challenges',
      'advanced_reports',
    ],
    limits: PREMIUM_ADULT_LIMITS,
    priceMonthly: 149,
    priceYearly: 1490,
    trialDays: 7,
    currency: 'TRY',
  },
  family_plan: {
    id: 'family_plan',
    name: 'Aile Planı',
    description: 'Çoklu çocuk, tam dünyalar, terapist bağlantısı, gelişmiş ebeveyn paneli',
    audience: ['parent'],
    b2b: false,
    features: [
      'multiple_children',
      'full_kids_worlds',
      'full_kids_games',
      'full_rewards',
      'full_reports',
      'therapist_connection',
      'advanced_parent_dashboard',
      'premium_reward_island',
      'sponsor_rewards',
    ],
    limits: FAMILY_LIMITS,
    priceMonthly: 199,
    priceYearly: 1990,
    trialDays: 7,
    currency: 'TRY',
  },
  therapist_license: {
    id: 'therapist_license',
    name: 'Terapist Pro',
    description: 'Sınırsız hasta, özel egzersiz oluşturucu, raporlar ve dışa aktarma',
    audience: ['therapist'],
    b2b: true,
    features: [
      'unlimited_patients',
      'advanced_analytics',
      'custom_exercise_builder',
      'therapist_reports',
      'export_tools',
      'patient_management',
    ],
    limits: THERAPIST_LIMITS,
    priceMonthly: 499,
    priceYearly: 4990,
    trialDays: 0,
    currency: 'TRY',
  },
  clinic: {
    id: 'clinic',
    name: 'Klinik Planı',
    description: 'Çoklu terapist koltuğu, klinik yönetimi, merkezi analitik',
    audience: ['therapist'],
    b2b: true,
    features: [
      'clinic_management',
      'therapist_seats',
      'centralized_analytics',
      'clinic_reports',
      'multi_therapist',
      'unlimited_patients',
      'custom_exercise_builder',
      'export_tools',
    ],
    limits: CLINIC_LIMITS,
    priceMonthly: 1499,
    priceYearly: 14990,
    trialDays: 0,
    currency: 'TRY',
  },
};

export function getPlanForRole(role: UserRole): PlanDefinition[] {
  return Object.values(PLAN_CATALOG).filter(
    (p) => p.id === 'free' || p.audience.includes(role),
  );
}

export function getSuggestedTierForRole(role: UserRole): keyof typeof PLAN_CATALOG {
  switch (role) {
    case 'parent':
      return 'family_plan';
    case 'therapist':
      return 'therapist_license';
    default:
      return 'adult_premium';
  }
}

export function getPlanFeatures(planId: string): BillingFeature[] {
  return PLAN_CATALOG[planId]?.features ?? [];
}

export function getPlanLimits(planId: string): PlanLimits {
  return PLAN_CATALOG[planId]?.limits ?? FREE_LIMITS;
}

export const FEATURE_LABELS: Record<BillingFeature, string> = {
  full_therapy: 'Tam terapi erişimi',
  unlimited_sessions: 'Sınırsız seans',
  advanced_analytics: 'Gelişmiş analitik',
  full_voice_archive: 'Tam ses arşivi',
  advanced_simulations: 'Gelişmiş simülasyonlar',
  premium_challenges: 'Premium meydan okumalar',
  advanced_reports: 'Gelişmiş raporlar',
  multiple_children: 'Çoklu çocuk profili',
  full_kids_worlds: 'Tüm çocuk dünyaları',
  full_kids_games: 'Tüm mini oyunlar',
  full_rewards: 'Tam ödül sistemi',
  full_reports: 'Tam raporlar',
  therapist_connection: 'Terapist bağlantısı',
  advanced_parent_dashboard: 'Gelişmiş ebeveyn paneli',
  premium_reward_island: 'Premium ödül adası',
  sponsor_rewards: 'Sponsor ödülleri',
  unlimited_patients: 'Sınırsız hasta',
  custom_exercise_builder: 'Özel egzersiz oluşturucu',
  therapist_reports: 'Terapist raporları',
  export_tools: 'Dışa aktarma araçları',
  patient_management: 'Hasta yönetimi',
  clinic_management: 'Klinik yönetimi',
  therapist_seats: 'Terapist koltukları',
  centralized_analytics: 'Merkezi analitik',
  clinic_reports: 'Klinik raporları',
  multi_therapist: 'Çoklu terapist',
};

/** Premium worlds/games locked on free kid plan */
export const PREMIUM_KIDS_WORLDS = ['library', 'mountain', 'candy', 'boss'];
export const PREMIUM_KIDS_GAMES = ['puzzle-boss', 'story-keeper', 'rhythm-run', 'paint-words'];
