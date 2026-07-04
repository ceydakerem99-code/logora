import type { AlertSeverity, AlertType, TherapistAlert, TherapySessionRow } from './types';
import { computeStreak, sessionsThisWeek } from './aggregators';

function daysSince(iso: string | null): number {
  if (!iso) return 999;
  return Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function computeAlerts(params: {
  therapistId: string;
  childId: string;
  patientId: string | null;
  childName: string;
  sessions: TherapySessionRow[];
}): Omit<TherapistAlert, 'id' | 'read'>[] {
  const { therapistId, childId, patientId, childName, sessions } = params;
  const alerts: Omit<TherapistAlert, 'id' | 'read'>[] = [];
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  const weekCount = sessionsThisWeek(sessions);
  const streak = computeStreak(sessions);
  const lastSession = sorted[0]?.created_at ?? null;
  const daysSinceLast = daysSince(lastSession);

  if (weekCount < 2 && daysSinceLast >= 3) {
    alerts.push({
      therapistId,
      childId,
      patientId,
      alertType: 'low_consistency',
      severity: weekCount === 0 ? 'critical' : 'warning',
      title: 'Düşük tutarlılık',
      message: `${childName} bu hafta ${weekCount} seans tamamladı. Seri: ${streak} gün.`,
      createdAt: new Date().toISOString(),
    });
  }

  if (daysSinceLast >= 5) {
    alerts.push({
      therapistId,
      childId,
      patientId,
      alertType: 'missed_sessions',
      severity: daysSinceLast >= 10 ? 'critical' : 'warning',
      title: 'Kaçırılan seanslar',
      message: `${childName} son seansını ${daysSinceLast} gün önce tamamladı.`,
      createdAt: new Date().toISOString(),
    });
  }

  const recent = sorted.slice(0, 5);
  const lowPronunciation = recent.filter((s) => (s.avg_pronunciation ?? 100) < 50);
  if (lowPronunciation.length >= 3) {
    alerts.push({
      therapistId,
      childId,
      patientId,
      alertType: 'low_pronunciation',
      severity: 'warning',
      title: 'Düşük telaffuz skoru',
      message: `${childName} son 5 seansın ${lowPronunciation.length}'inde telaffuz %50 altında.`,
      createdAt: new Date().toISOString(),
    });
  }

  const struggleSessions = recent.filter((s) => s.advancement === 'repeat');
  if (struggleSessions.length >= 3) {
    alerts.push({
      therapistId,
      childId,
      patientId,
      alertType: 'repeated_struggle',
      severity: 'warning',
      title: 'Tekrarlayan zorluk',
      message: `${childName} son seanslarda aynı seviyede tekrar ediyor.`,
      createdAt: new Date().toISOString(),
    });
  }

  if (sorted.length >= 6) {
    const recentAvg = avg(sorted.slice(0, 3).map((s) => s.avg_score ?? 0));
    const priorAvg = avg(sorted.slice(3, 6).map((s) => s.avg_score ?? 0));
    if (priorAvg - recentAvg >= 15) {
      alerts.push({
        therapistId,
        childId,
        patientId,
        alertType: 'performance_drop',
        severity: 'critical',
        title: 'Ani performans düşüşü',
        message: `${childName} skorunda %${Math.round(priorAvg - recentAvg)} düşüş gözlendi.`,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return alerts;
}

export function alertSeverityColor(severity: AlertSeverity): string {
  switch (severity) {
    case 'critical':
      return '#EF4444';
    case 'warning':
      return '#F59E0B';
    default:
      return '#3B82F6';
  }
}

export function alertTypeLabel(type: AlertType): string {
  const labels: Record<AlertType, string> = {
    low_consistency: 'Düşük Tutarlılık',
    repeated_struggle: 'Tekrarlayan Zorluk',
    low_pronunciation: 'Düşük Telaffuz',
    missed_sessions: 'Kaçırılan Seans',
    performance_drop: 'Performans Düşüşü',
  };
  return labels[type];
}
