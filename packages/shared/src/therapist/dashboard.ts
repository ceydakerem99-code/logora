import type { TherapistAlert } from '../analytics/types';
import { computeAlerts } from '../analytics/alerts';
import type { TherapySessionRow } from '../analytics/types';
import type { UnifiedPatient, TherapistDashboardStats, ScheduleItem } from './types';

export function buildDashboardStats(params: {
  patients: UnifiedPatient[];
  weeklySessionCount: number;
  alerts: TherapistAlert[];
  newReportCount: number;
  upcomingSchedules: ScheduleItem[];
}): TherapistDashboardStats {
  const { patients, alerts } = params;

  return {
    totalPatients: patients.length,
    activePatients: patients.filter((p) => p.streakStatus === 'active' || p.sessionsThisWeek > 0).length,
    childPatients: patients.filter((p) => p.patientType === 'child').length,
    adultPatients: patients.filter((p) => p.patientType === 'adult').length,
    weeklySessions: params.weeklySessionCount,
    pendingReviews: patients.reduce((s, p) => s + p.pendingReviews, 0),
    alertCount: alerts.filter((a) => !a.read).length,
    newReports: params.newReportCount,
    recentPatients: [...patients]
      .sort((a, b) => {
        const da = a.lastSessionDate ? new Date(a.lastSessionDate).getTime() : 0;
        const db = b.lastSessionDate ? new Date(b.lastSessionDate).getTime() : 0;
        return db - da;
      })
      .slice(0, 6),
    upcomingSchedules: params.upcomingSchedules,
    recentAlerts: alerts.slice(0, 5),
  };
}

export function syncAlertsForPatient(params: {
  therapistId: string;
  patientId: string;
  childId: string | null;
  childName: string;
  sessions: TherapySessionRow[];
}): Omit<TherapistAlert, 'id' | 'read'>[] {
  if (!params.childId) return [];
  return computeAlerts({
    therapistId: params.therapistId,
    childId: params.childId,
    patientId: params.patientId,
    childName: params.childName,
    sessions: params.sessions,
  });
}

export function aggregateVoiceAnalysis(
  sessions: TherapySessionRow[],
  voicePhonemes: Record<string, number>[] = [],
): {
  pronunciation: number;
  fluency: number;
  speed: number;
  pause: number;
  overall: number;
  phonemes: { phoneme: string; accuracy: number }[];
} {
  const recent = sessions.slice(0, 10);
  const avg = (key: keyof TherapySessionRow) => {
    const vals = recent.map((s) => s[key] as number).filter((v) => typeof v === 'number');
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  };

  const map = new Map<string, { total: number; count: number }>();
  for (const s of recent) {
    if (s.phoneme_analysis) {
      for (const [p, v] of Object.entries(s.phoneme_analysis)) {
        const prev = map.get(p) ?? { total: 0, count: 0 };
        map.set(p, { total: prev.total + v, count: prev.count + 1 });
      }
    }
  }
  for (const ph of voicePhonemes) {
    for (const [p, v] of Object.entries(ph)) {
      const prev = map.get(p) ?? { total: 0, count: 0 };
      map.set(p, { total: prev.total + v, count: prev.count + 1 });
    }
  }

  const phonemes = Array.from(map.entries())
    .map(([phoneme, { total, count }]) => ({ phoneme, accuracy: Math.round(total / count) }))
    .sort((a, b) => b.accuracy - a.accuracy);

  const retryAvg = avg('avg_retries');
  const pauseScore = Math.max(0, 100 - Math.round(retryAvg * 15));

  return {
    pronunciation: avg('avg_pronunciation'),
    fluency: avg('avg_fluency'),
    speed: avg('avg_score'),
    pause: pauseScore,
    overall: avg('avg_score'),
    phonemes,
  };
}
