import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import {
  buildChildAnalytics,
  buildPatientListItem,
  type ChildAnalytics,
  type PatientListItem,
  type TherapistAlert,
  type TherapySessionRow,
  type VoiceRecordItem,
  type ActivityFilter,
  type PerformanceFilter,
} from '@logora/shared/analytics';
import type { DisorderType } from '@logora/shared/types/database';
import { generateDemoSessions, generateDemoSnapshot } from '../lib/therapist/demoData';
import { createDemoPatient, buildDemoChildAnalytics } from '../lib/therapist/demoPatient';

interface TherapistAnalyticsState {
  patients: PatientListItem[];
  childAnalytics: Record<string, ChildAnalytics>;
  alerts: TherapistAlert[];
  voiceRecords: Record<string, VoiceRecordItem[]>;
  isLoading: boolean;
  useDemoFallback: boolean;

  fetchAllPatients: (therapistId: string) => Promise<void>;
  fetchChildAnalytics: (
    therapistId: string,
    childId: string,
    childName: string,
    age: number,
    disorder?: DisorderType,
  ) => Promise<ChildAnalytics>;
  fetchAlerts: (therapistId: string) => Promise<void>;
  markAlertRead: (alertId: string) => Promise<void>;
  fetchVoiceRecords: (childId: string) => Promise<VoiceRecordItem[]>;
  filterPatients: (params: {
    search?: string;
    ageMin?: number;
    ageMax?: number;
    disorder?: DisorderType | 'all';
    performance?: PerformanceFilter;
    activity?: ActivityFilter;
  }) => PatientListItem[];
  addDemoPatient: () => PatientListItem;
}

async function fetchLatestSnapshot(childId: string) {
  const { data } = await supabase
    .from('child_analytics_snapshots')
    .select('*')
    .eq('child_id', childId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

async function fetchSessionsForChild(childId: string): Promise<TherapySessionRow[]> {
  const { data } = await supabase
    .from('child_therapy_sessions')
    .select('*')
    .eq('child_id', childId)
    .order('created_at', { ascending: true });

  return (data ?? []) as TherapySessionRow[];
}

function mapVoiceRecords(data: unknown[]): VoiceRecordItem[] {
  return (data as Array<Record<string, unknown>>).map((r) => ({
    id: r.id as string,
    childId: r.child_id as string | null,
    expectedText: r.expected_text as string | null,
    transcript: r.transcript as string | null,
    audioUrl: r.audio_url as string | null,
    pronunciationScore: (r.pronunciation_score as number) ?? 0,
    fluencyScore: (r.fluency_score as number) ?? 0,
    speedScore: (r.speed_score as number) ?? 0,
    overallScore: (r.overall_score as number) ?? 0,
    phonemeAnalysis: r.phoneme_analysis as Record<string, number> | null,
    createdAt: r.created_at as string,
  }));
}

export const useTherapistAnalyticsStore = create<TherapistAnalyticsState>((set, get) => ({
  patients: [],
  childAnalytics: {},
  alerts: [],
  voiceRecords: {},
  isLoading: false,
  useDemoFallback: false,

  fetchAllPatients: async (therapistId) => {
    set({ isLoading: true });
    const { data: links } = await supabase
      .from('therapist_patient_links')
      .select(`
        id, patient_id, child_id,
        profiles!therapist_patient_links_patient_id_fkey(full_name),
        child_profiles(full_name, age)
      `)
      .eq('therapist_id', therapistId)
      .eq('status', 'active');

    if (!links || links.length === 0) {
      set({ patients: [], isLoading: false, useDemoFallback: true });
      return;
    }

    const patients: PatientListItem[] = [];
    let anyDemo = false;

    for (const link of links as Array<Record<string, unknown>>) {
      const childProfiles = link.child_profiles as { full_name: string; age: number } | null;
      const profiles = link.profiles as { full_name: string };
      const childId = (link.child_id as string) ?? `demo-${link.id}`;
      const childName = childProfiles?.full_name ?? profiles.full_name;
      const age = childProfiles?.age ?? 7;

      let sessions = childId.startsWith('demo-')
        ? []
        : await fetchSessionsForChild(childId);

      if (sessions.length === 0) {
        sessions = generateDemoSessions(childId);
        anyDemo = true;
      }

      const snapshot = childId.startsWith('demo-')
        ? generateDemoSnapshot(childId)
        : await fetchLatestSnapshot(childId);

      const disorder = (snapshot?.disorder as DisorderType) ?? 'articulation';

      patients.push(
        buildPatientListItem({
          linkId: link.id as string,
          patientId: link.patient_id as string,
          childId: link.child_id as string | null,
          childName,
          parentName: profiles.full_name,
          age,
          disorder,
          sessions,
          snapshot: snapshot ?? generateDemoSnapshot(childId),
        }),
      );
    }

    set({ patients, isLoading: false, useDemoFallback: anyDemo });
  },

  fetchChildAnalytics: async (therapistId, childId, childName, age, disorder = 'articulation') => {
    let sessions = await fetchSessionsForChild(childId);
    let snapshot = await fetchLatestSnapshot(childId);
    let useDemo = false;

    if (sessions.length === 0) {
      sessions = generateDemoSessions(childId, disorder);
      snapshot = generateDemoSnapshot(childId);
      useDemo = true;
    }

    const voiceRecords = await get().fetchVoiceRecords(childId);
    const resolvedDisorder = (snapshot?.disorder as DisorderType) ?? disorder;

    const analytics = buildChildAnalytics({
      childId,
      childName,
      age,
      disorder: resolvedDisorder,
      sessions,
      voiceRecords,
      snapshot: snapshot ?? undefined,
    });

    set((s) => ({
      childAnalytics: { ...s.childAnalytics, [childId]: analytics },
      useDemoFallback: useDemo,
    }));

    return analytics;
  },

  fetchAlerts: async (therapistId) => {
    const { data } = await supabase
      .from('therapist_alerts')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false })
      .limit(50);

    const alerts: TherapistAlert[] = (data ?? []).map((a: Record<string, unknown>) => ({
      id: a.id as string,
      therapistId: a.therapist_id as string,
      childId: a.child_id as string,
      patientId: a.patient_id as string | null,
      alertType: a.alert_type as TherapistAlert['alertType'],
      severity: a.severity as TherapistAlert['severity'],
      title: a.title as string,
      message: a.message as string,
      read: a.read as boolean,
      createdAt: a.created_at as string,
    }));

    set({ alerts });
  },

  markAlertRead: async (alertId) => {
    await supabase.from('therapist_alerts').update({ read: true }).eq('id', alertId);
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, read: true } : a)),
    }));
  },

  fetchVoiceRecords: async (childId) => {
    const { data } = await supabase
      .from('voice_records')
      .select('*')
      .eq('child_id', childId)
      .order('created_at', { ascending: false })
      .limit(50);

    const records = mapVoiceRecords(data ?? []);
    set((s) => ({ voiceRecords: { ...s.voiceRecords, [childId]: records } }));
    return records;
  },

  filterPatients: (params) => {
    let list = [...get().patients];

    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.childName.toLowerCase().includes(q) ||
          p.parentName.toLowerCase().includes(q) ||
          p.disorderLabel.toLowerCase().includes(q),
      );
    }

    if (params.ageMin != null) list = list.filter((p) => p.age >= params.ageMin!);
    if (params.ageMax != null) list = list.filter((p) => p.age <= params.ageMax!);

    if (params.disorder && params.disorder !== 'all') {
      list = list.filter((p) => p.disorder === params.disorder);
    }

    if (params.performance && params.performance !== 'all') {
      list = list.filter((p) => {
        if (params.performance === 'high') return p.overallScore >= 80;
        if (params.performance === 'medium') return p.overallScore >= 60 && p.overallScore < 80;
        return p.overallScore < 60;
      });
    }

    if (params.activity && params.activity !== 'all') {
      list = list.filter((p) => {
        if (params.activity === 'active') return p.streakStatus === 'active';
        if (params.activity === 'at_risk') return p.streakStatus === 'at_risk';
        return p.streakStatus === 'broken';
      });
    }

    return list;
  },

  addDemoPatient: () => {
    const { patients } = get();
    const { patient, childId, sessions } = createDemoPatient(patients.length);
    const analytics = buildDemoChildAnalytics(
      childId,
      patient.childName,
      patient.age,
      patient.disorder,
      sessions,
    );

    set((s) => ({
      patients: [patient, ...s.patients],
      childAnalytics: { ...s.childAnalytics, [childId]: analytics },
      useDemoFallback: true,
      isLoading: false,
    }));

    return patient;
  },
}));
