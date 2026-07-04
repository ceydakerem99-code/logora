import type { DisorderType } from '../types/database';
import type { PatientListItem, TherapistAlert, TherapySessionRow } from '../analytics/types';

export type PatientType = 'child' | 'adult';

export type PatientFilterType = 'all' | 'child' | 'adult';
export type ProgressFilter = 'all' | 'high' | 'medium' | 'low' | 'regression';
export type InactivityFilter = 'all' | 'active' | 'inactive' | 'at_risk';

export interface UnifiedPatient extends PatientListItem {
  patientType: PatientType;
  parentId: string;
  parentEmail: string;
  activePlanTitle: string | null;
  improvementPercent: number;
  lastActivityLabel: string;
  hasRiskAlert: boolean;
  pendingReviews: number;
}

export interface TherapistDashboardStats {
  totalPatients: number;
  activePatients: number;
  childPatients: number;
  adultPatients: number;
  weeklySessions: number;
  pendingReviews: number;
  alertCount: number;
  newReports: number;
  recentPatients: UnifiedPatient[];
  upcomingSchedules: ScheduleItem[];
  recentAlerts: TherapistAlert[];
}

export interface ScheduleItem {
  id: string;
  title: string;
  patientName: string;
  patientType: PatientType;
  dueAt: string;
  completed: boolean;
  scheduleType: string;
}

export interface TherapyPlanItem {
  id?: string;
  plan_id?: string;
  exercise_id?: string | null;
  custom_exercise_id?: string | null;
  exercise_type: string;
  title: string;
  difficulty: number;
  phoneme_focus?: string | null;
  session_order: number;
  repeat_count: number;
  notes?: string | null;
}

export interface TherapyPlanFull {
  id: string;
  therapist_id: string;
  patient_id: string | null;
  child_id: string | null;
  title: string;
  description: string | null;
  disorder_id: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  items: TherapyPlanItem[];
}

export interface TimelineEvent {
  id: string;
  type: 'assessment' | 'milestone' | 'regression' | 'improvement' | 'plan_completed' | 'session' | 'note';
  title: string;
  description: string;
  date: string;
  score?: number;
}

export interface VoiceAnalysisSummary {
  pronunciationScore: number;
  fluencyScore: number;
  speedScore: number;
  pauseScore: number;
  overallScore: number;
  phonemes: { phoneme: string; accuracy: number; trend?: number }[];
  weakest: string[];
  strongest: string[];
}

export interface TherapistProfileForm {
  full_name: string;
  specialization: string;
  license_number: string;
  clinic_name: string;
  years_experience: number;
  bio: string;
}

export interface PatientSearchParams {
  query?: string;
  patientType?: PatientFilterType;
  disorder?: DisorderType | 'all';
  progress?: ProgressFilter;
  inactivity?: InactivityFilter;
  phonemeWeakness?: string;
  ageMin?: number;
  ageMax?: number;
  riskAlertsOnly?: boolean;
}

function daysSince(iso: string | null): number {
  if (!iso) return 999;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

function formatLastActivity(iso: string | null): string {
  if (!iso) return 'Aktivite yok';
  const days = daysSince(iso);
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Dün';
  if (days < 7) return `${days} gün önce`;
  if (days < 30) return `${Math.floor(days / 7)} hafta önce`;
  return `${Math.floor(days / 30)} ay önce';
}

export function buildUnifiedPatient(params: {
  link: { id: string; patient_id: string; child_id: string | null };
  parentName: string;
  parentEmail: string;
  childName?: string | null;
  childAge?: number | null;
  disorder: DisorderType;
  sessions: TherapySessionRow[];
  voiceRecordDates?: string[];
  snapshot?: {
    current_level?: number;
    engagement_score?: number;
  };
  activePlanTitle?: string | null;
  hasAlert?: boolean;
  pendingReviews?: number;
}): UnifiedPatient {
  const isChild = !!params.link.child_id;
  const sorted = [...params.sessions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const recentScores = sorted.slice(0, 5).map((s) => s.avg_score ?? 0);
  const olderScores = sorted.slice(5, 10).map((s) => s.avg_score ?? 0);
  const recentAvg = recentScores.length ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length : 0;
  const olderAvg = olderScores.length ? olderScores.reduce((a, b) => a + b, 0) / olderScores.length : recentAvg;
  const improvementPercent = Math.round(recentAvg - olderAvg);

  const lastDate = sorted[0]?.created_at ?? params.voiceRecordDates?.[0] ?? null;
  const weekSessions = sorted.filter((s) => daysSince(s.created_at) < 7).length;

  let streakStatus: PatientListItem['streakStatus'] = 'broken';
  const streakDays = computeStreakFromDates([
    ...sorted.map((s) => s.created_at),
    ...(params.voiceRecordDates ?? []),
  ]);
  if (streakDays >= 3) streakStatus = 'active';
  else if (streakDays >= 1 || weekSessions >= 1) streakStatus = 'at_risk';

  const base = {
    linkId: params.link.id,
    patientId: params.link.patient_id,
    childId: params.link.child_id,
    childName: isChild ? (params.childName ?? params.parentName) : params.parentName,
    parentName: params.parentName,
    age: isChild ? (params.childAge ?? 0) : 0,
    disorder: params.disorder,
    disorderLabel: params.disorder,
    activeTherapyPath: params.activePlanTitle ?? params.disorder,
    currentWorld: 0,
    currentLevel: params.snapshot?.current_level ?? sorted[0]?.therapy_level ?? 1,
    streakStatus,
    engagementScore: params.snapshot?.engagement_score ?? Math.min(100, weekSessions * 20 + streakDays * 5),
    overallScore: Math.round(recentAvg),
    lastSessionDate: lastDate,
    sessionsThisWeek: weekSessions,
  };

  return {
    ...base,
    patientType: isChild ? 'child' : 'adult',
    parentId: params.link.patient_id,
    parentEmail: params.parentEmail,
    activePlanTitle: params.activePlanTitle ?? null,
    improvementPercent,
    lastActivityLabel: formatLastActivity(lastDate),
    hasRiskAlert: params.hasAlert ?? false,
    pendingReviews: params.pendingReviews ?? 0,
  };
}

function computeStreakFromDates(dates: string[]): number {
  if (dates.length === 0) return 0;
  const days = new Set(dates.map((d) => d.slice(0, 10)));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (days.has(d.toISOString().slice(0, 10))) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function filterUnifiedPatients(
  patients: UnifiedPatient[],
  params: PatientSearchParams,
): UnifiedPatient[] {
  let list = [...patients];

  if (params.query) {
    const q = params.query.toLowerCase();
    list = list.filter(
      (p) =>
        p.childName.toLowerCase().includes(q) ||
        p.parentName.toLowerCase().includes(q) ||
        p.parentEmail.toLowerCase().includes(q) ||
        p.disorderLabel.toLowerCase().includes(q) ||
        p.activePlanTitle?.toLowerCase().includes(q),
    );
  }

  if (params.patientType && params.patientType !== 'all') {
    list = list.filter((p) => p.patientType === params.patientType);
  }

  if (params.disorder && params.disorder !== 'all') {
    list = list.filter((p) => p.disorder === params.disorder);
  }

  if (params.progress && params.progress !== 'all') {
    list = list.filter((p) => {
      if (params.progress === 'regression') return p.improvementPercent < -5;
      if (params.progress === 'high') return p.overallScore >= 80;
      if (params.progress === 'medium') return p.overallScore >= 60 && p.overallScore < 80;
      return p.overallScore < 60;
    });
  }

  if (params.inactivity && params.inactivity !== 'all') {
    list = list.filter((p) => {
      if (params.inactivity === 'active') return p.streakStatus === 'active';
      if (params.inactivity === 'at_risk') return p.streakStatus === 'at_risk';
      return p.streakStatus === 'broken';
    });
  }

  if (params.riskAlertsOnly) {
    list = list.filter((p) => p.hasRiskAlert);
  }

  if (params.ageMin != null) list = list.filter((p) => p.age >= params.ageMin!);
  if (params.ageMax != null) list = list.filter((p) => p.age <= params.ageMax!);

  return list;
}

export function buildTimelineEvents(params: {
  sessions: TherapySessionRow[];
  notes: { content: string; created_at: string; note_type?: string }[];
  plans: { title: string; created_at: string; is_active: boolean }[];
  assessmentDate?: string | null;
}): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  if (params.assessmentDate) {
    events.push({
      id: 'assessment',
      type: 'assessment',
      title: 'İlk Değerlendirme',
      description: 'Terapi süreci başladı',
      date: params.assessmentDate,
    });
  }

  for (const s of params.sessions) {
    const score = s.avg_score ?? 0;
    events.push({
      id: `session-${s.id}`,
      type: score >= 80 ? 'improvement' : score < 50 ? 'regression' : 'session',
      title: `Seans — ${s.game_id ?? 'Egzersiz'}`,
      description: `Skor: %${score} · Seviye ${s.therapy_level ?? '-'}`,
      date: s.created_at,
      score,
    });
  }

  for (const n of params.notes) {
    events.push({
      id: `note-${n.created_at}`,
      type: 'note',
      title: n.note_type === 'weekly_goal' ? 'Haftalık Hedef' : 'Terapist Notu',
      description: n.content.slice(0, 120),
      date: n.created_at,
    });
  }

  for (const p of params.plans.filter((pl) => !pl.is_active)) {
    events.push({
      id: `plan-${p.created_at}`,
      type: 'plan_completed',
      title: 'Plan Tamamlandı',
      description: p.title,
      date: p.created_at,
    });
  }

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export { formatLastActivity, daysSince };
