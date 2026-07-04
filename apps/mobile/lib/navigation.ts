import type { UserRole } from '@logora/shared/types/database';
import { resolvePostAuthRoute, ROLE_ONBOARDING_ROUTES } from '@logora/shared/auth';

/** @deprecated Use resolvePostAuthRoute from @logora/shared/auth */
export function getHomeRoute(role: UserRole | undefined, isOnboarded: boolean, therapistVerified = true): string {
  if (!role) return '/';
  return resolvePostAuthRoute({ role, isOnboarded, therapistVerified });
}

export function getOnboardingRoute(role: UserRole | undefined): string {
  if (!role) return '/(auth)/role-select';
  return ROLE_ONBOARDING_ROUTES[role] ?? ROLE_ONBOARDING_ROUTES.adult;
}

export async function navigateAfterAuth(
  fetchProfile: () => Promise<void>,
  getState: () => { profile: { role: UserRole } | null; isOnboarded: boolean },
  checkTherapistVerified?: () => Promise<boolean>,
): Promise<string> {
  await fetchProfile();
  const { profile, isOnboarded } = getState();
  if (!profile) return '/(auth)/login';

  let therapistVerified = true;
  if (profile.role === 'therapist' && checkTherapistVerified) {
    therapistVerified = await checkTherapistVerified();
  }

  return resolvePostAuthRoute({
    role: profile.role,
    isOnboarded,
    therapistVerified,
  });
}
