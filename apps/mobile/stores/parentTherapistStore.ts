import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { ensureParentInviteCode } from '../lib/authHelpers';
import type { TherapistNote, ProgressReport, TherapistPatientLink } from '@logora/shared/types/database';

interface LinkedTherapist {
  link: TherapistPatientLink;
  therapistName: string;
  therapistEmail: string;
}

interface ParentTherapistState {
  links: LinkedTherapist[];
  pendingLinks: LinkedTherapist[];
  notes: TherapistNote[];
  reports: ProgressReport[];
  parentInviteCode: string | null;
  isLoading: boolean;

  loadInviteCode: (parentId: string) => Promise<string>;
  fetchLinksForParent: (parentId: string) => Promise<void>;
  fetchNotesForChild: (childId: string, parentId: string) => Promise<void>;
  fetchReportsForChild: (childId: string) => Promise<void>;
  requestConnection: (parentId: string, childId: string, therapistEmail: string) => Promise<void>;
  approveLink: (linkId: string, parentId: string) => Promise<void>;
  rejectLink: (linkId: string, parentId: string) => Promise<void>;
  getActiveLink: (childId: string) => LinkedTherapist | undefined;
}

export const useParentTherapistStore = create<ParentTherapistState>((set, get) => ({
  links: [],
  pendingLinks: [],
  notes: [],
  reports: [],
  parentInviteCode: null,
  isLoading: false,

  loadInviteCode: async (parentId) => {
    const code = await ensureParentInviteCode(parentId);
    set({ parentInviteCode: code });
    return code;
  },

  fetchLinksForParent: async (parentId) => {
    set({ isLoading: true });
    const { data } = await supabase
      .from('therapist_patient_links')
      .select(`
        *,
        therapists:therapist_id(id, profiles:profiles!therapists_id_fkey(full_name, email))
      `)
      .eq('patient_id', parentId);

    if (data) {
      const mapped: LinkedTherapist[] = data.map((item: any) => ({
        link: item as TherapistPatientLink,
        therapistName: item.therapists?.profiles?.full_name ?? 'Terapist',
        therapistEmail: item.therapists?.profiles?.email ?? '',
      }));
      set({
        links: mapped.filter((l) => l.link.status === 'active'),
        pendingLinks: mapped.filter((l) => l.link.status === 'pending'),
      });
    }
    set({ isLoading: false });
  },

  fetchNotesForChild: async (childId, parentId) => {
    const { data } = await supabase
      .from('therapist_notes')
      .select('*')
      .or(`child_id.eq.${childId},patient_id.eq.${parentId}`)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) set({ notes: data as TherapistNote[] });
  },

  fetchReportsForChild: async (childId) => {
    const { data } = await supabase
      .from('progress_reports')
      .select('*')
      .eq('child_id', childId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) set({ reports: data as ProgressReport[] });
  },

  requestConnection: async (parentId, childId, therapistEmail) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', therapistEmail.trim())
      .maybeSingle();

    if (!profile) throw new Error('Terapist bulunamadı');

    const { data: therapist } = await supabase
      .from('therapists')
      .select('id')
      .eq('id', profile.id)
      .maybeSingle();

    if (!therapist) throw new Error('Bu e-posta terapist hesabına ait değil');

    const { error } = await supabase.from('therapist_patient_links').insert({
      therapist_id: therapist.id,
      patient_id: parentId,
      child_id: childId,
      status: 'pending',
    });
    if (error) throw error;

    await supabase.from('therapist_connection_requests').insert({
      therapist_id: therapist.id,
      parent_id: parentId,
      child_id: childId,
      status: 'pending',
    });

    await get().fetchLinksForParent(parentId);
  },

  approveLink: async (linkId, parentId) => {
    await supabase.from('therapist_patient_links').update({ status: 'active' }).eq('id', linkId);
    await get().fetchLinksForParent(parentId);
  },

  rejectLink: async (linkId, parentId) => {
    await supabase.from('therapist_patient_links').update({ status: 'inactive' }).eq('id', linkId);
    await get().fetchLinksForParent(parentId);
  },

  getActiveLink: (childId) =>
    get().links.find((l) => l.link.child_id === childId && l.link.status === 'active'),
}));
