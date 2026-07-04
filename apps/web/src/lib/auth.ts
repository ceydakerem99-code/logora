import { supabase } from './supabase';
import type { UserRole } from '@logora/shared/types/database';

export async function resolveWebPostAuthRoute(userId: string): Promise<string> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarding_completed')
    .eq('id', userId)
    .single();

  if (!profile) return '/';

  const role = profile.role as UserRole;

  if (role === 'admin') return '/admin';

  if (role === 'therapist') {
    const { data: therapist } = await supabase
      .from('therapists')
      .select('verification_status, verified, specialization, license_number')
      .eq('id', userId)
      .maybeSingle();

    const verified = therapist?.verification_status === 'approved' || therapist?.verified === true;
    const onboarded = profile.onboarding_completed && therapist?.specialization && therapist?.license_number;

    if (!onboarded || !verified) return '/dashboard/onboarding';
    return '/dashboard';
  }

  return '/';
}

export async function requireWebRole(allowed: UserRole[]): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return false;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (!profile) return false;
  if (profile.role === 'admin') return true;
  return allowed.includes(profile.role as UserRole);
}
