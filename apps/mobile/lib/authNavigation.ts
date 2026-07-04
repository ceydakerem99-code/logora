import type { Router } from 'expo-router';

type NavRouter = Pick<Router, 'replace' | 'dismissAll'>;

/** Leave nested stacks (child/parent tabs) before replacing the root route. */
export function replaceRootRoute(router: NavRouter, href: string) {
  try {
    router.dismissAll?.();
  } catch {
    // Navigation stack may already be at root.
  }
  router.replace(href as Parameters<Router['replace']>[0]);
}
