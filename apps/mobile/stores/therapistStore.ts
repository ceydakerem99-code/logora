import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { saveTherapistProfileRecord } from '../lib/therapistProfile';
import type { TherapistPatientLink, TherapyPlan, ProgressReport, TherapistNote, ExerciseAssignment, CustomExercise, Exercise } from '@logora/shared/types/database';

export interface TherapistMessage {
  id: string;
  therapist_id: string;
  patient_id: string;
  child_id: string | null;
  message_type: string;
  subject: string | null;
  content: string;
  read_by_parent: boolean;
  created_at: string;
}

interface PatientWithProfile {
  link: TherapistPatientLink;
  profile: { full_name: string; email: string; avatar_url: string | null };
  child?: { full_name: string; age: number; level: number; coins: number };
}

export type { PatientWithProfile };

interface TherapistState {
  patients: PatientWithProfile[];
  pendingPatients: PatientWithProfile[];
  therapyPlans: TherapyPlan[];
  reports: ProgressReport[];
  notes: TherapistNote[];
  assignments: ExerciseAssignment[];
  customExercises: CustomExercise[];
  exercises: Exercise[];
  messages: TherapistMessage[];
  isLoading: boolean;

  fetchPatients: (therapistId: string) => Promise<void>;
  fetchPendingPatients: (therapistId: string) => Promise<void>;
  addPatient: (therapistId: string, patientEmail: string, childId?: string) => Promise<void>;
  connectByParentInviteCode: (therapistId: string, inviteCode: string, childId?: string) => Promise<void>;
  removePatient: (linkId: string) => Promise<void>;
  fetchTherapyPlans: (therapistId: string) => Promise<void>;
  createTherapyPlan: (plan: Omit<TherapyPlan, 'id' | 'created_at'>) => Promise<void>;
  createTherapyPlanWithItems: (params: {
    plan: Omit<TherapyPlan, 'id' | 'created_at'>;
    items: Array<{ title: string; exercise_type: string; difficulty: number; phoneme_focus?: string; repeat_count: number }>;
  }) => Promise<void>;
  saveTherapistProfile: (userId: string, data: {
    full_name: string;
    specialization: string;
    license_number: string;
    clinic_name: string;
    years_experience: number;
    bio: string;
  }) => Promise<void>;
  fetchReports: (therapistId: string) => Promise<void>;
  createReport: (report: Omit<ProgressReport, 'id' | 'created_at'>) => Promise<ProgressReport | null>;
  fetchNotes: (therapistId: string, patientId?: string) => Promise<void>;
  addNote: (note: Omit<TherapistNote, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  assignExercise: (params: {
    therapistId: string;
    patientId?: string;
    childId?: string;
    exerciseId?: string;
    customExerciseId?: string;
    planId?: string;
    dueDate?: string;
    assignmentNote?: string;
    targetPhoneme?: string;
    targetGame?: string;
    repeatCount?: number;
  }) => Promise<void>;
  fetchAssignments: (therapistId: string, childId?: string) => Promise<ExerciseAssignment[]>;
  createCustomExercise: (exercise: Omit<CustomExercise, 'id' | 'created_at' | 'is_approved'>) => Promise<CustomExercise | null>;
  fetchCustomExercises: (therapistId: string) => Promise<CustomExercise[]>;
  sendMessage: (params: {
    therapistId: string;
    patientId: string;
    childId?: string;
    messageType: 'recommendation' | 'weekly_focus' | 'motivation';
    subject?: string;
    content: string;
  }) => Promise<void>;
  fetchMessages: (therapistId: string, patientId?: string) => Promise<TherapistMessage[]>;
  fetchExercises: () => Promise<Exercise[]>;
  acceptPatientLink: (linkId: string, therapistId: string) => Promise<void>;
  rejectPatientLink: (linkId: string, therapistId: string) => Promise<void>;
}

export const useTherapistStore = create<TherapistState>((set, get) => ({
  patients: [],
  pendingPatients: [],
  therapyPlans: [],
  reports: [],
  notes: [],
  assignments: [],
  customExercises: [],
  exercises: [],
  messages: [],
  isLoading: false,

  fetchPatients: async (therapistId) => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('therapist_patient_links')
      .select(`
        *,
        profiles!therapist_patient_links_patient_id_fkey(full_name, email, avatar_url),
        child_profiles(full_name, age, level, coins)
      `)
      .eq('therapist_id', therapistId)
      .eq('status', 'active');

    if (!error && data) {
      const patients = data.map((item: any) => ({
        link: item,
        profile: item.profiles,
        child: item.child_profiles,
      }));
      set({ patients });
    }
    set({ isLoading: false });
  },

  fetchPendingPatients: async (therapistId) => {
    const { data } = await supabase
      .from('therapist_patient_links')
      .select(`
        *,
        profiles!therapist_patient_links_patient_id_fkey(full_name, email, avatar_url),
        child_profiles(full_name, age, level, coins)
      `)
      .eq('therapist_id', therapistId)
      .eq('status', 'pending');

    if (data) {
      const pendingPatients = data.map((item: any) => ({
        link: item,
        profile: item.profiles,
        child: item.child_profiles,
      }));
      set({ pendingPatients });
    }
  },

  addPatient: async (therapistId, patientEmail, childId) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', patientEmail)
      .single();

    if (!profile) throw new Error('Kullanıcı bulunamadı');

    const { error } = await supabase.from('therapist_patient_links').insert({
      therapist_id: therapistId,
      patient_id: profile.id,
      child_id: childId || null,
      status: 'pending',
    });

    if (error) throw error;

    await supabase.from('therapist_connection_requests').insert({
      therapist_id: therapistId,
      parent_id: profile.id,
      child_id: childId || null,
      status: 'pending',
    });

    await get().fetchPendingPatients(therapistId);
  },

  connectByParentInviteCode: async (therapistId, inviteCode, childId) => {
    const { lookupParentByInviteCode } = await import('../lib/authHelpers');
    const parent = await lookupParentByInviteCode(inviteCode);
    if (!parent) throw new Error('Geçersiz davet kodu');

    const { error: linkError } = await supabase.from('therapist_patient_links').insert({
      therapist_id: therapistId,
      patient_id: parent.parent_id,
      child_id: childId || null,
      status: 'pending',
    });
    if (linkError) throw linkError;

    await supabase.from('therapist_connection_requests').insert({
      therapist_id: therapistId,
      parent_id: parent.parent_id,
      child_id: childId || null,
      invite_code: inviteCode.toUpperCase(),
      status: 'pending',
    });

    await get().fetchPendingPatients(therapistId);
  },

  removePatient: async (linkId) => {
    await supabase
      .from('therapist_patient_links')
      .update({ status: 'inactive' })
      .eq('id', linkId);

    set({ patients: get().patients.filter(p => p.link.id !== linkId) });
  },

  fetchTherapyPlans: async (therapistId) => {
    const { data } = await supabase
      .from('therapy_plans')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false });

    if (data) set({ therapyPlans: data as TherapyPlan[] });
  },

  createTherapyPlan: async (plan) => {
    const { error } = await supabase.from('therapy_plans').insert(plan);
    if (error) throw error;
    await get().fetchTherapyPlans(plan.therapist_id);
  },

  createTherapyPlanWithItems: async ({ plan, items }) => {
    const { data: created, error } = await supabase.from('therapy_plans').insert(plan).select().single();
    if (error || !created) throw error ?? new Error('Plan oluşturulamadı');

    if (items.length) {
      await supabase.from('therapy_plan_items').insert(
        items.map((item, idx) => ({
          plan_id: created.id,
          title: item.title,
          exercise_type: item.exercise_type,
          difficulty: item.difficulty,
          phoneme_focus: item.phoneme_focus ?? null,
          session_order: idx,
          repeat_count: item.repeat_count,
        })),
      );
    }
    await get().fetchTherapyPlans(plan.therapist_id);
  },

  saveTherapistProfile: async (userId, data) => {
    await saveTherapistProfileRecord(userId, data);
  },

  fetchReports: async (therapistId) => {
    const { data } = await supabase
      .from('progress_reports')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false });

    if (data) set({ reports: data as ProgressReport[] });
  },

  createReport: async (report) => {
    const { data, error } = await supabase
      .from('progress_reports')
      .insert(report)
      .select()
      .single();

    if (error) {
      console.error('Create report error:', error);
      return null;
    }

    await get().fetchReports(report.therapist_id!);
    return data as ProgressReport;
  },

  fetchNotes: async (therapistId, patientId) => {
    let query = supabase
      .from('therapist_notes')
      .select('*')
      .eq('therapist_id', therapistId);

    if (patientId) {
      query = query.or(`patient_id.eq.${patientId},child_id.eq.${patientId}`);
    }

    const { data } = await query.order('created_at', { ascending: false });
    if (data) set({ notes: data as TherapistNote[] });
  },

  addNote: async (note) => {
    const { error } = await supabase.from('therapist_notes').insert({
      ...note,
      note_type: (note as Record<string, unknown>).note_type ?? 'progress',
      visible_to_parent: (note as Record<string, unknown>).visible_to_parent ?? true,
    });
    if (error) throw error;
    await get().fetchNotes(note.therapist_id);
  },

  assignExercise: async (params) => {
    const { error } = await supabase.from('exercise_assignments').insert({
      therapist_id: params.therapistId,
      patient_id: params.patientId || null,
      child_id: params.childId || null,
      exercise_id: params.exerciseId || null,
      custom_exercise_id: params.customExerciseId || null,
      plan_id: params.planId || null,
      due_date: params.dueDate || null,
      assignment_note: params.assignmentNote || null,
      target_phoneme: params.targetPhoneme || null,
      target_game: params.targetGame || null,
      repeat_count: params.repeatCount || null,
    });

    if (error) throw error;
    await get().fetchAssignments(params.therapistId, params.childId);
  },

  fetchAssignments: async (therapistId, childId) => {
    let query = supabase
      .from('exercise_assignments')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('assigned_at', { ascending: false });

    if (childId) query = query.eq('child_id', childId);

    const { data } = await query;
    if (data) set({ assignments: data as ExerciseAssignment[] });
    return (data ?? []) as ExerciseAssignment[];
  },

  createCustomExercise: async (exercise) => {
    const { data, error } = await supabase
      .from('custom_exercises')
      .insert({ ...exercise, is_approved: true })
      .select()
      .single();

    if (error) {
      console.error('Create custom exercise error:', error);
      return null;
    }

    await get().fetchCustomExercises(exercise.therapist_id);
    return data as CustomExercise;
  },

  fetchCustomExercises: async (therapistId) => {
    const { data } = await supabase
      .from('custom_exercises')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false });

    if (data) set({ customExercises: data as CustomExercise[] });
    return (data ?? []) as CustomExercise[];
  },

  sendMessage: async (params) => {
    const { error } = await supabase.from('therapist_messages').insert({
      therapist_id: params.therapistId,
      patient_id: params.patientId,
      child_id: params.childId || null,
      message_type: params.messageType,
      subject: params.subject || null,
      content: params.content,
    });

    if (error) throw error;
  },

  fetchMessages: async (therapistId, patientId) => {
    let query = supabase
      .from('therapist_messages')
      .select('*')
      .eq('therapist_id', therapistId)
      .order('created_at', { ascending: false });

    if (patientId) query = query.eq('patient_id', patientId);

    const { data } = await query;
    const messages = (data ?? []) as TherapistMessage[];
    set({ messages });
    return messages;
  },

  fetchExercises: async () => {
    const { data } = await supabase
      .from('exercises')
      .select('*')
      .eq('is_active', true)
      .order('order_index');

    if (data) set({ exercises: data as Exercise[] });
    return (data ?? []) as Exercise[];
  },

  acceptPatientLink: async (linkId, therapistId) => {
    await supabase.from('therapist_patient_links').update({ status: 'active' }).eq('id', linkId);
    await get().fetchPatients(therapistId);
    await get().fetchPendingPatients(therapistId);
  },

  rejectPatientLink: async (linkId, therapistId) => {
    await supabase.from('therapist_patient_links').update({ status: 'inactive' }).eq('id', linkId);
    await get().fetchPendingPatients(therapistId);
  },
}));
