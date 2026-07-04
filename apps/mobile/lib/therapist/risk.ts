import type { PatientListItem } from '@logora/shared/analytics';

export type PatientRiskLevel = 'green' | 'yellow' | 'red';

export interface PatientRiskInfo {
  level: PatientRiskLevel;
  label: string;
  color: string;
  bg: string;
}

export function computePatientRisk(patient: PatientListItem): PatientRiskInfo {
  const daysSinceSession = patient.lastSessionDate
    ? Math.floor((Date.now() - new Date(patient.lastSessionDate).getTime()) / 86400000)
    : 999;

  if (
    patient.streakStatus === 'broken' ||
    daysSinceSession > 10 ||
    patient.engagementScore < 35 ||
    patient.overallScore < 45
  ) {
    return { level: 'red', label: 'Acil takip', color: '#DC2626', bg: '#FEE2E2' };
  }

  if (
    patient.streakStatus === 'at_risk' ||
    daysSinceSession > 5 ||
    patient.engagementScore < 60 ||
    patient.sessionsThisWeek < 2
  ) {
    return { level: 'yellow', label: 'Dikkat', color: '#D97706', bg: '#FEF3C7' };
  }

  return { level: 'green', label: 'İyi gidiyor', color: '#059669', bg: '#D1FAE5' };
}

export type RiskFilter = PatientRiskLevel | 'all';

export function matchesRiskFilter(patient: PatientListItem, filter: RiskFilter): boolean {
  if (filter === 'all') return true;
  return computePatientRisk(patient).level === filter;
}
