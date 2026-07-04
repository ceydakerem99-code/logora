import { supabase } from './supabase';
import { isMissingColumnError } from './dbErrors';

export interface TherapistProfileInput {
  full_name: string;
  specialization: string;
  license_number: string;
  clinic_name: string;
  years_experience: number;
  bio: string;
}

export async function saveTherapistProfileRecord(
  userId: string,
  data: TherapistProfileInput,
): Promise<void> {
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ full_name: data.full_name, role: 'therapist' })
    .eq('id', userId);
  if (profileError) throw new Error(profileError.message);

  const corePayload = {
    id: userId,
    specialization: data.specialization,
    license_number: data.license_number,
    years_experience: data.years_experience,
    bio: data.bio,
  };

  const withClinic = {
    ...corePayload,
    clinic_name: data.clinic_name || null,
  };

  let { error: therapistError } = await supabase
    .from('therapists')
    .upsert(withClinic, { onConflict: 'id' });

  if (therapistError && isMissingColumnError(therapistError.message, 'clinic_name')) {
    ({ error: therapistError } = await supabase
      .from('therapists')
      .upsert(corePayload, { onConflict: 'id' }));
  }

  if (therapistError) throw new Error(therapistError.message);
}
