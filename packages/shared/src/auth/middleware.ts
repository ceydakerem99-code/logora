import type { UserRole } from '../types/database';
import { hasPermission, type Permission } from './permissions';

/** Server-side role gate for API routes and RPC wrappers */
export function assertRole(role: UserRole | undefined, allowed: UserRole[]): void {
  if (!role) throw new AuthError('Unauthorized', 401);
  if (role === 'admin') return;
  if (!allowed.includes(role)) throw new AuthError('Forbidden', 403);
}

export function assertPermission(role: UserRole | undefined, permission: Permission): void {
  if (!hasPermission(role, permission)) throw new AuthError('Forbidden', 403);
}

export function assertOwnership(actorId: string, ownerId: string): void {
  if (actorId !== ownerId) throw new AuthError('Forbidden', 403);
}

export function assertTherapistPatientLink(
  therapistId: string,
  link: { therapist_id: string; status: string },
): void {
  if (link.therapist_id !== therapistId) throw new AuthError('Forbidden', 403);
  if (link.status !== 'active') throw new AuthError('Connection not active', 403);
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
