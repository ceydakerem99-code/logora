import * as SecureStore from 'expo-secure-store';
import { supabase } from '../supabase';

const LOCAL_KEY = (therapistId: string) => `therapist_invite_${therapistId}`;

function generateCode(): string {
  return `THR-${Math.random().toString(36).slice(2, 5).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;
}

export interface TherapistInviteRecord {
  code: string;
  expiresAt: string | null;
  createdAt: string;
}

async function saveLocal(therapistId: string, record: TherapistInviteRecord) {
  await SecureStore.setItemAsync(LOCAL_KEY(therapistId), JSON.stringify(record));
}

async function loadLocal(therapistId: string): Promise<TherapistInviteRecord | null> {
  const raw = await SecureStore.getItemAsync(LOCAL_KEY(therapistId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TherapistInviteRecord;
  } catch {
    return null;
  }
}

export async function ensureTherapistInviteCode(therapistId: string): Promise<TherapistInviteRecord> {
  const { data: existing } = await supabase
    .from('therapist_invite_codes')
    .select('code, expires_at, created_at')
    .eq('therapist_id', therapistId)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing?.code) {
    const record = {
      code: existing.code,
      expiresAt: existing.expires_at,
      createdAt: existing.created_at,
    };
    await saveLocal(therapistId, record);
    return record;
  }

  const local = await loadLocal(therapistId);
  if (local) return local;

  return regenerateTherapistInviteCode(therapistId);
}

export async function regenerateTherapistInviteCode(therapistId: string): Promise<TherapistInviteRecord> {
  await supabase
    .from('therapist_invite_codes')
    .update({ is_active: false })
    .eq('therapist_id', therapistId);

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
  const createdAt = new Date().toISOString();

  const { error } = await supabase.from('therapist_invite_codes').insert({
    therapist_id: therapistId,
    code,
    is_active: true,
    expires_at: expiresAt,
    regenerated_at: createdAt,
  });

  const record = { code, expiresAt, createdAt };
  if (error) {
    await saveLocal(therapistId, record);
    return record;
  }
  await saveLocal(therapistId, record);
  return record;
}

export async function lookupTherapistByInviteCode(code: string) {
  const { data, error } = await supabase.rpc('get_therapist_by_invite_code', {
    invite_code: code.toUpperCase(),
  });
  if (error || !data?.length) return null;
  return data[0] as { therapist_id: string; therapist_name: string };
}

export async function joinTherapistByCode(
  parentId: string,
  childId: string | null,
  inviteCode: string,
): Promise<void> {
  const therapist = await lookupTherapistByInviteCode(inviteCode);
  if (!therapist) throw new Error('Geçersiz veya süresi dolmuş davet kodu');

  const { data: existing } = await supabase
    .from('therapist_patient_links')
    .select('id, status')
    .eq('therapist_id', therapist.therapist_id)
    .eq('patient_id', parentId)
    .eq('child_id', childId)
    .maybeSingle();

  if (existing?.status === 'active') {
    throw new Error('Bu terapistle zaten bağlısınız');
  }

  if (existing) {
    await supabase.from('therapist_patient_links').update({ status: 'pending' }).eq('id', existing.id);
  } else {
    const { error } = await supabase.from('therapist_patient_links').insert({
      therapist_id: therapist.therapist_id,
      patient_id: parentId,
      child_id: childId,
      status: 'pending',
    });
    if (error) throw error;
  }

  await supabase.from('therapist_connection_requests').insert({
    therapist_id: therapist.therapist_id,
    parent_id: parentId,
    child_id: childId,
    invite_code: inviteCode.toUpperCase(),
    status: 'pending',
  });
}

export function inviteCodeStatus(expiresAt: string | null): 'active' | 'expired' {
  if (!expiresAt) return 'active';
  return new Date(expiresAt) > new Date() ? 'active' : 'expired';
}

export function inviteQrPayload(code: string): string {
  return `logora://join-therapist?code=${encodeURIComponent(code)}`;
}
