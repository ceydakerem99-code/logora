import { supabase } from './supabase';
import {
  getDisorderLabel,
  type TherapySessionRow,
  type TherapistAlert,
  type VoiceRecordItem,
} from '@logora/shared/analytics';
import {
  buildUnifiedPatient,
  buildDashboardStats,
  syncAlertsForPatient,
  filterUnifiedPatients,
  buildTimelineEvents,
  aggregateVoiceAnalysis,
  type UnifiedPatient,
  type TherapistDashboardStats,
  type PatientSearchParams,
  type ScheduleItem,
  type TherapyPlanFull,
  type TimelineEvent,
} from '@logora/shared/therapist';
import type { DisorderType } from '@logora/shared/types/database';

export type {
  UnifiedPatient,
  TherapistDashboardStats,
  PatientSearchParams,
  ScheduleItem,
  TherapyPlanFull,
  TimelineEvent,
};

function mapVoiceRecord(r: Record<string, unknown>): VoiceRecordItem {
  return {
    id: r.id as string,
    childId: r.child_id as string | null,
    expectedText: r.expected_text as string,
    transcript: r.transcript as string,
    audioUrl: r.audio_url as string,
    pronunciationScore: (r.pronunciation_score as number) ?? 0,
    fluencyScore: (r.fluency_score as number) ?? 0,
    speedScore: (r.speed_score as number) ?? 0,
    overallScore: (r.overall_score as number) ?? 0,
    phonemeAnalysis: r.phoneme_analysis as Record<string, number>,
    createdAt: r.created_at as string,
  };
}

function mapDbAlert(r: Record<string, unknown>): TherapistAlert {
  return {
    id: r.id as string,
    therapistId: r.therapist_id as string,
    childId: r.child_id as string,
    patientId: r.patient_id as string | null,
    alertType: r.alert_type as TherapistAlert['alertType'],
    severity: r.severity as TherapistAlert['severity'],
    title: r.title as string,
    message: r.message as string,
    read: r.read as boolean,
    createdAt: r.created_at as string,
  };
}

export async function fetchUnifiedPatients(therapistId: string): Promise<UnifiedPatient[]> {
  const { data: links } = await supabase
    .from('therapist_patient_links')
    .select(`
      id, patient_id, child_id,
      child_profiles(full_name, age),
      profiles!therapist_patient_links_patient_id_fkey(full_name, email)
    `)
    .eq('therapist_id', therapistId)
    .eq('status', 'active');

  if (!links?.length) return [];

  const childIds = links.map((l) => l.child_id).filter(Boolean) as string[];
  const adultIds = links.filter((l) => !l.child_id).map((l) => l.patient_id);

  const [sessionsRes, snapshotsRes, plansRes, alertsRes, voiceChildRes, voiceAdultRes] = await Promise.all([
    childIds.length
      ? supabase.from('child_therapy_sessions').select('*').in('child_id', childIds).order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    childIds.length
      ? supabase.from('child_analytics_snapshots').select('*').in('child_id', childIds).order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase
      .from('therapy_plans')
      .select('id, child_id, patient_id, title, is_active')
      .eq('therapist_id', therapistId)
      .eq('is_active', true),
    supabase
      .from('therapist_alerts')
      .select('*')
      .eq('therapist_id', therapistId)
      .eq('read', false),
    childIds.length
      ? supabase.from('voice_records').select('child_id, created_at').in('child_id', childIds).order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    adultIds.length
      ? supabase.from('voice_records').select('user_id, created_at').in('user_id', adultIds).order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const sessionsByChild = new Map<string, TherapySessionRow[]>();
  for (const s of (sessionsRes.data ?? []) as TherapySessionRow[]) {
    const list = sessionsByChild.get(s.child_id) ?? [];
    list.push(s);
    sessionsByChild.set(s.child_id, list);
  }

  const snapshotByChild = new Map<string, Record<string, unknown>>();
  for (const snap of snapshotsRes.data ?? []) {
    if (!snapshotByChild.has(snap.child_id)) snapshotByChild.set(snap.child_id, snap);
  }

  const planByTarget = new Map<string, string>();
  for (const p of plansRes.data ?? []) {
    const key = p.child_id ?? p.patient_id;
    if (key) planByTarget.set(key, p.title);
  }

  const alertChildIds = new Set((alertsRes.data ?? []).map((a) => a.child_id).filter(Boolean));

  const voiceDatesByChild = new Map<string, string[]>();
  for (const v of voiceChildRes.data ?? []) {
    const list = voiceDatesByChild.get(v.child_id) ?? [];
    list.push(v.created_at);
    voiceDatesByChild.set(v.child_id, list);
  }

  const voiceDatesByAdult = new Map<string, string[]>();
  for (const v of voiceAdultRes.data ?? []) {
    const list = voiceDatesByAdult.get(v.user_id) ?? [];
    list.push(v.created_at);
    voiceDatesByAdult.set(v.user_id, list);
  }

  return links.map((link) => {
    const child = link.child_profiles as { full_name: string; age: number } | null;
    const parent = link.profiles as { full_name: string; email: string };
    const childId = link.child_id as string | null;
    const targetId = childId ?? (link.patient_id as string);

    const sessions = childId ? sessionsByChild.get(childId) ?? [] : [];
    const snapshot = childId ? snapshotByChild.get(childId) : undefined;
    const voiceDates = childId
      ? voiceDatesByChild.get(childId) ?? []
      : voiceDatesByAdult.get(link.patient_id as string) ?? [];

    const patient = buildUnifiedPatient({
      link: { id: link.id as string, patient_id: link.patient_id as string, child_id: childId },
      parentName: parent.full_name,
      parentEmail: parent.email,
      childName: child?.full_name,
      childAge: child?.age,
      disorder: (snapshot?.disorder as DisorderType) ?? 'articulation',
      sessions,
      voiceRecordDates: voiceDates,
      snapshot: snapshot
        ? { current_level: snapshot.current_level as number, engagement_score: snapshot.engagement_score as number }
        : undefined,
      activePlanTitle: planByTarget.get(targetId) ?? null,
      hasAlert: childId ? alertChildIds.has(childId) : false,
    });

    patient.disorderLabel = getDisorderLabel(patient.disorder);
    return patient;
  });
}

export async function persistComputedAlerts(therapistId: string, patients: UnifiedPatient[]): Promise<void> {
  for (const p of patients.filter((x) => x.childId)) {
    const { data: sessions } = await supabase
      .from('child_therapy_sessions')
      .select('*')
      .eq('child_id', p.childId!)
      .order('created_at', { ascending: false })
      .limit(20);

    const computed = syncAlertsForPatient({
      therapistId,
      patientId: p.patientId,
      childId: p.childId,
      childName: p.childName,
      sessions: (sessions ?? []) as TherapySessionRow[],
    });

    for (const alert of computed) {
      const { data: existing } = await supabase
        .from('therapist_alerts')
        .select('id')
        .eq('therapist_id', therapistId)
        .eq('child_id', alert.childId)
        .eq('alert_type', alert.alertType)
        .eq('read', false)
        .maybeSingle();

      if (!existing) {
        await supabase.from('therapist_alerts').insert({
          therapist_id: alert.therapistId,
          child_id: alert.childId,
          patient_id: alert.patientId,
          alert_type: alert.alertType,
          severity: alert.severity,
          title: alert.title,
          message: alert.message,
        });
      }
    }
  }
}

export async function fetchDashboardStats(therapistId: string): Promise<TherapistDashboardStats> {
  const patients = await fetchUnifiedPatients(therapistId);
  await persistComputedAlerts(therapistId, patients);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const childIds = patients.map((p) => p.childId).filter(Boolean) as string[];
  const adultIds = patients.filter((p) => !p.childId).map((p) => p.patientId);

  const [childSessions, adultVoice, alertsRes, reportsRes, schedulesRes] = await Promise.all([
    childIds.length
      ? supabase
          .from('child_therapy_sessions')
          .select('id', { count: 'exact', head: true })
          .in('child_id', childIds)
          .gte('created_at', weekAgo.toISOString())
      : Promise.resolve({ count: 0 }),
    adultIds.length
      ? supabase
          .from('voice_records')
          .select('id', { count: 'exact', head: true })
          .in('user_id', adultIds)
          .gte('created_at', weekAgo.toISOString())
      : Promise.resolve({ count: 0 }),
    supabase
      .from('therapist_alerts')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('progress_reports')
      .select('id', { count: 'exact', head: true })
      .eq('therapist_id', therapistId)
      .gte('created_at', weekAgo.toISOString()),
    supabase
      .from('therapist_schedules')
      .select('*')
      .eq('therapist_id', therapistId)
      .eq('completed', false)
      .gte('due_at', new Date().toISOString())
      .order('due_at', { ascending: true })
      .limit(8),
  ]);

  const weeklySessions = (childSessions.count ?? 0) + (adultVoice.count ?? 0);
  const alerts = (alertsRes.data ?? []).map(mapDbAlert);

  const patientNameMap = new Map<string, UnifiedPatient>();
  for (const p of patients) {
    if (p.childId) patientNameMap.set(p.childId, p);
    patientNameMap.set(p.patientId, p);
  }

  const upcomingSchedules: ScheduleItem[] = (schedulesRes.data ?? []).map((s) => {
    const target = s.child_id ?? s.patient_id;
    const p = target ? patientNameMap.get(target) : undefined;
    return {
      id: s.id,
      title: s.title,
      patientName: p?.childName ?? 'Danışan',
      patientType: s.child_id ? 'child' : 'adult',
      dueAt: s.due_at,
      completed: s.completed,
      scheduleType: s.schedule_type,
    };
  });

  return buildDashboardStats({
    patients,
    weeklySessionCount: weeklySessions,
    alerts,
    newReportCount: reportsRes.count ?? 0,
    upcomingSchedules,
  });
}

export async function searchPatients(therapistId: string, params: PatientSearchParams): Promise<UnifiedPatient[]> {
  const patients = await fetchUnifiedPatients(therapistId);
  return filterUnifiedPatients(patients, params);
}

export async function fetchPatientTimeline(
  therapistId: string,
  targetId: string,
  isChild: boolean,
): Promise<TimelineEvent[]> {
  const [sessionsRes, notesRes, plansRes] = await Promise.all([
    isChild
      ? supabase.from('child_therapy_sessions').select('*').eq('child_id', targetId).order('created_at', { ascending: true })
      : Promise.resolve({ data: [] }),
    supabase
      .from('therapist_notes')
      .select('content, created_at, note_type')
      .eq('therapist_id', therapistId)
      .or(isChild ? `child_id.eq.${targetId}` : `patient_id.eq.${targetId}`),
    supabase
      .from('therapy_plans')
      .select('title, created_at, is_active')
      .eq('therapist_id', therapistId)
      .or(isChild ? `child_id.eq.${targetId}` : `patient_id.eq.${targetId}`),
  ]);

  return buildTimelineEvents({
    sessions: (sessionsRes.data ?? []) as TherapySessionRow[],
    notes: notesRes.data ?? [],
    plans: plansRes.data ?? [],
    assessmentDate: sessionsRes.data?.[0]?.created_at ?? null,
  });
}

export async function fetchVoiceRecords(targetId: string, isChild: boolean): Promise<VoiceRecordItem[]> {
  const query = supabase.from('voice_records').select('*').order('created_at', { ascending: false }).limit(50);
  const { data } = isChild ? await query.eq('child_id', targetId) : await query.eq('user_id', targetId);
  return (data ?? []).map(mapVoiceRecord);
}

export async function fetchVoiceAnalysis(targetId: string, isChild: boolean) {
  const [sessionsRes, voiceRes] = await Promise.all([
    isChild
      ? supabase.from('child_therapy_sessions').select('*').eq('child_id', targetId).order('created_at', { ascending: false }).limit(20)
      : Promise.resolve({ data: [] }),
    fetchVoiceRecords(targetId, isChild),
  ]);

  const phonemes = voiceRes
    .map((v) => v.phonemeAnalysis)
    .filter(Boolean) as Record<string, number>[];

  return aggregateVoiceAnalysis((sessionsRes.data ?? []) as TherapySessionRow[], phonemes);
}

export async function fetchTherapyPlans(therapistId: string): Promise<TherapyPlanFull[]> {
  const { data: plans } = await supabase
    .from('therapy_plans')
    .select('*')
    .eq('therapist_id', therapistId)
    .order('created_at', { ascending: false });

  if (!plans?.length) return [];

  const planIds = plans.map((p) => p.id);
  const { data: items } = await supabase
    .from('therapy_plan_items')
    .select('*')
    .in('plan_id', planIds)
    .order('session_order', { ascending: true });

  const itemsByPlan = new Map<string, typeof items>();
  for (const item of items ?? []) {
    const list = itemsByPlan.get(item.plan_id) ?? [];
    list.push(item);
    itemsByPlan.set(item.plan_id, list);
  }

  return plans.map((p) => ({
    ...p,
    items: (itemsByPlan.get(p.id) ?? []).map((i) => ({
      id: i.id,
      plan_id: i.plan_id,
      exercise_id: i.exercise_id,
      custom_exercise_id: i.custom_exercise_id,
      exercise_type: i.exercise_type ?? 'word_repetition',
      title: i.title,
      difficulty: i.difficulty ?? 2,
      phoneme_focus: i.phoneme_focus,
      session_order: i.session_order ?? 0,
      repeat_count: i.repeat_count ?? 1,
      notes: i.notes,
    })),
  })) as TherapyPlanFull[];
}

export async function createTherapyPlanWithItems(params: {
  therapistId: string;
  title: string;
  description?: string;
  patientId?: string;
  childId?: string;
  disorderId?: string;
  startDate?: string;
  endDate?: string;
  sessionCount: number;
  durationWeeks: number;
  difficulty: number;
  phonemeFocus?: string;
  items: Array<{
    title: string;
    exercise_type: string;
    difficulty: number;
    phoneme_focus?: string;
    repeat_count: number;
  }>;
}): Promise<void> {
  const { data: plan, error } = await supabase
    .from('therapy_plans')
    .insert({
      therapist_id: params.therapistId,
      patient_id: params.childId ? null : params.patientId ?? null,
      child_id: params.childId ?? null,
      title: params.title,
      description: params.description ?? `${params.sessionCount} seans · ${params.durationWeeks} hafta`,
      disorder_id: params.disorderId ?? null,
      start_date: params.startDate ?? new Date().toISOString().slice(0, 10),
      end_date: params.endDate ?? null,
      is_active: true,
    })
    .select()
    .single();

  if (error || !plan) throw error ?? new Error('Plan oluşturulamadı');

  if (params.items.length) {
    await supabase.from('therapy_plan_items').insert(
      params.items.map((item, idx) => ({
        plan_id: plan.id,
        title: item.title,
        exercise_type: item.exercise_type,
        difficulty: item.difficulty,
        phoneme_focus: item.phoneme_focus ?? params.phonemeFocus ?? null,
        session_order: idx,
        repeat_count: item.repeat_count,
      })),
    );
  }
}

export async function markAlertRead(alertId: string): Promise<void> {
  await supabase.from('therapist_alerts').update({ read: true }).eq('id', alertId);
}

export async function fetchTherapistProfile(userId: string) {
  const [{ data: profile }, { data: therapist }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('therapists').select('*').eq('id', userId).maybeSingle(),
  ]);
  return { profile, therapist };
}

export async function saveTherapistProfile(
  userId: string,
  data: {
    full_name: string;
    specialization: string;
    license_number: string;
    clinic_name: string;
    years_experience: number;
    bio: string;
    language?: string;
  },
): Promise<void> {
  const corePayload = {
    id: userId,
    specialization: data.specialization,
    license_number: data.license_number,
    years_experience: data.years_experience,
    bio: data.bio,
  };

  await supabase.from('profiles').update({ full_name: data.full_name, language: data.language ?? 'tr' }).eq('id', userId);

  let { error } = await supabase.from('therapists').upsert(
    { ...corePayload, clinic_name: data.clinic_name || null },
  );

  if (error && /clinic_name/i.test(error.message)) {
    ({ error } = await supabase.from('therapists').upsert(corePayload));
  }

  if (error) throw error;
}

export async function isTherapistOnboarded(userId: string): Promise<boolean> {
  const { data } = await supabase.from('therapists').select('specialization, license_number').eq('id', userId).maybeSingle();
  return !!(data?.specialization && data?.license_number);
}
