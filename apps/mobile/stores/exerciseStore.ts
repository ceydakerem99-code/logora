import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { insertVoiceRecord, type VoiceRecordInsert } from '../lib/voiceRecord';
import { DEMO_EXERCISES } from '../lib/demoExercises';
import type { TranscriptionResult } from '../lib/voiceAnalysis';
import type { Disorder, Exercise, ExerciseAssignment, VoiceRecord } from '@logora/shared/types/database';

interface ExerciseState {
  disorders: Disorder[];
  exercises: Exercise[];
  assignments: ExerciseAssignment[];
  currentExercise: Exercise | null;
  voiceRecords: VoiceRecord[];
  lastAnalysisResult: TranscriptionResult | null;
  isLoading: boolean;

  fetchDisorders: () => Promise<void>;
  fetchExercises: (disorderId?: string) => Promise<void>;
  fetchAssignments: (userId: string) => Promise<void>;
  fetchVoiceRecords: (userId: string, childId?: string) => Promise<void>;
  setCurrentExercise: (exercise: Exercise | null) => void;
  setLastAnalysisResult: (result: TranscriptionResult | null) => void;
  completeAssignment: (assignmentId: string) => Promise<void>;
  saveVoiceRecord: (record: VoiceRecordInsert) => Promise<VoiceRecord | null>;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  disorders: [],
  exercises: [],
  assignments: [],
  currentExercise: null,
  voiceRecords: [],
  lastAnalysisResult: null,
  isLoading: false,

  fetchDisorders: async () => {
    const { data, error } = await supabase
      .from('disorders')
      .select('*')
      .order('name');

    if (!error && data) {
      set({ disorders: data as Disorder[] });
    }
  },

  fetchExercises: async (disorderId) => {
    set({ isLoading: true });
    let query = supabase.from('exercises').select('*').eq('is_active', true);

    if (disorderId) {
      query = query.eq('disorder_id', disorderId);
    }

    const { data, error } = await query.order('difficulty').order('order_index');

    if (!error && data && data.length > 0) {
      set({ exercises: data as Exercise[] });
    } else {
      set({ exercises: DEMO_EXERCISES });
    }
    set({ isLoading: false });
  },

  fetchAssignments: async (userId) => {
    const { data, error } = await supabase
      .from('exercise_assignments')
      .select('*, exercises(*)')
      .or(`patient_id.eq.${userId},child_id.eq.${userId}`)
      .eq('completed', false)
      .order('assigned_at', { ascending: false });

    if (!error && data) {
      set({ assignments: data as ExerciseAssignment[] });
    }
  },

  fetchVoiceRecords: async (userId, childId) => {
    let query = supabase.from('voice_records').select('*');

    if (childId) {
      query = query.eq('child_id', childId);
    } else {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(50);

    if (!error && data) {
      set({ voiceRecords: data as VoiceRecord[] });
    }
  },

  setCurrentExercise: (exercise) => set({ currentExercise: exercise }),

  setLastAnalysisResult: (result) => set({ lastAnalysisResult: result }),

  completeAssignment: async (assignmentId) => {
    await supabase
      .from('exercise_assignments')
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq('id', assignmentId);

    const { assignments } = get();
    set({ assignments: assignments.filter(a => a.id !== assignmentId) });
  },

  saveVoiceRecord: async (record) => {
    const data = await insertVoiceRecord(record);
    if (!data) return null;

    const { voiceRecords } = get();
    set({ voiceRecords: [data, ...voiceRecords] });
    return data;
  },
}));
