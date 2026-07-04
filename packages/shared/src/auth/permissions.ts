import type { UserRole } from '../types/database';

export type AppRole = UserRole | 'child';

export type AuthRouteGroup =
  | 'auth'
  | 'onboarding'
  | 'parent'
  | 'child'
  | 'adult'
  | 'therapist'
  | 'admin';

/** Which roles may access each route group */
export const ROLE_ACCESS: Record<AuthRouteGroup, UserRole[]> = {
  auth: ['adult', 'parent', 'therapist', 'admin'],
  onboarding: ['adult', 'parent', 'therapist'],
  parent: ['parent'],
  child: ['parent'], // child mode entered by parent only
  adult: ['adult'],
  therapist: ['therapist'],
  admin: ['admin'],
};

/** Post-login home route per role */
export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  parent: '/(parent)/dashboard',
  adult: '/(adult)/dashboard',
  therapist: '/(therapist)/(tabs)/patients',
  admin: '/admin',
};

/** Onboarding route per role */
export const ROLE_ONBOARDING_ROUTES: Record<UserRole, string> = {
  parent: '/(onboarding)/parent',
  adult: '/(onboarding)/adult',
  therapist: '/(onboarding)/therapist',
  admin: '/admin',
};

export function canAccessRouteGroup(role: UserRole | undefined, group: AuthRouteGroup): boolean {
  if (!role) return group === 'auth';
  if (role === 'admin') return true;
  return ROLE_ACCESS[group]?.includes(role) ?? false;
}

export function resolvePostAuthRoute(params: {
  role: UserRole;
  isOnboarded: boolean;
  therapistVerified?: boolean;
}): string {
  const { role, isOnboarded } = params;

  if (role === 'admin') return ROLE_HOME_ROUTES.admin;

  if (!isOnboarded) {
    return ROLE_ONBOARDING_ROUTES[role] ?? ROLE_ONBOARDING_ROUTES.adult;
  }

  return ROLE_HOME_ROUTES[role] ?? ROLE_HOME_ROUTES.adult;
}

export function getRouteGroupFromPath(path: string): AuthRouteGroup | null {
  if (path.includes('(auth)')) return 'auth';
  if (path.includes('(onboarding)')) return 'onboarding';
  if (path.includes('(parent)')) return 'parent';
  if (path.includes('(child)')) return 'child';
  if (path.includes('(adult)')) return 'adult';
  if (path.includes('(therapist)')) return 'therapist';
  if (path.includes('/admin')) return 'admin';
  return null;
}

export type Permission =
  | 'parent.dashboard'
  | 'parent.child_mode'
  | 'parent.manage_children'
  | 'parent.connect_therapist'
  | 'parent.rewards'
  | 'parent.screen_time'
  | 'child.therapy'
  | 'adult.dashboard'
  | 'adult.sessions'
  | 'therapist.dashboard'
  | 'therapist.patients'
  | 'therapist.plans'
  | 'admin.all';

const PERMISSION_MATRIX: Record<UserRole, Permission[]> = {
  parent: [
    'parent.dashboard',
    'parent.child_mode',
    'parent.manage_children',
    'parent.connect_therapist',
    'parent.rewards',
    'parent.screen_time',
  ],
  adult: ['adult.dashboard', 'adult.sessions'],
  therapist: ['therapist.dashboard', 'therapist.patients', 'therapist.plans'],
  admin: ['admin.all'],
};

export function hasPermission(role: UserRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  if (role === 'admin') return true;
  return PERMISSION_MATRIX[role]?.includes(permission) ?? false;
}

export function ownsChild(parentId: string, childParentId: string): boolean {
  return parentId === childParentId;
}
