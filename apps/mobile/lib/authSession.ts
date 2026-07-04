import type { Router } from 'expo-router';
import { replaceRootRoute } from './authNavigation';
import { useAuthStore } from '../stores/authStore';

/** Sign out and return to the public welcome screen */
export async function signOutAndNavigate(router: Pick<Router, 'replace' | 'dismissAll'>) {
  await useAuthStore.getState().signOut();
  replaceRootRoute(router, '/');
}
