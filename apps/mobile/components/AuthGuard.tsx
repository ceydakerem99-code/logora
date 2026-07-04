import { useEffect, useRef } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { canAccessRouteGroup, getRouteGroupFromPath, resolvePostAuthRoute } from '@logora/shared/auth';
import { BRAND_PURPLE } from '../lib/brand';

interface AuthGuardProps {
  allowedGroup: 'parent' | 'child' | 'adult' | 'therapist' | 'onboarding';
  children: React.ReactNode;
}

function LoadingView() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BRAND_PURPLE }}>
      <ActivityIndicator size="large" color="#fff" />
    </View>
  );
}

function routeMatchesTarget(segments: string[], target: string): boolean {
  const normalizedTarget = target.replace(/[()]/g, '').split('/').filter(Boolean);
  const normalizedSegments = segments.map((segment) => segment.replace(/[()]/g, '')).filter(Boolean);
  if (normalizedTarget.length === 0) return false;
  return normalizedTarget.every((part, index) => normalizedSegments[index] === part);
}

export function AuthGuard({ allowedGroup, children }: AuthGuardProps) {
  const router = useRouter();
  const segments = useSegments();
  const lastRedirect = useRef<string | null>(null);
  const { session, profile, isOnboarded, isLoading, therapistVerified } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    if (!session) {
      if (lastRedirect.current !== '/') {
        lastRedirect.current = '/';
        router.replace('/');
      }
      return;
    }

    if (!profile) {
      void useAuthStore.getState().fetchProfile();
      return;
    }

    const path = segments.join('/');
    const currentGroup = getRouteGroupFromPath(path);

    if (!canAccessRouteGroup(profile.role, allowedGroup)) {
      const target = resolvePostAuthRoute({
        role: profile.role,
        isOnboarded,
        therapistVerified,
      });
      if (!routeMatchesTarget(segments, target) && lastRedirect.current !== target) {
        lastRedirect.current = target;
        router.replace(target as any);
      }
      return;
    }

    if (allowedGroup !== 'onboarding' && !isOnboarded && profile.role !== 'admin') {
      const target = resolvePostAuthRoute({ role: profile.role, isOnboarded: false });
      if (currentGroup !== 'onboarding' && lastRedirect.current !== target) {
        lastRedirect.current = target;
        router.replace(target as any);
      }
      return;
    }

    if (allowedGroup === 'onboarding' && isOnboarded && profile.role !== 'therapist') {
      const target = resolvePostAuthRoute({ role: profile.role, isOnboarded: true });
      if (currentGroup !== profile.role && lastRedirect.current !== target) {
        lastRedirect.current = target;
        router.replace(target as any);
      }
    }
  }, [session, profile, isOnboarded, isLoading, allowedGroup, segments, therapistVerified, router]);

  if (isLoading) {
    return <LoadingView />;
  }

  if (!session || !profile) {
    return <LoadingView />;
  }

  if (!canAccessRouteGroup(profile.role, allowedGroup)) {
    return <LoadingView />;
  }

  if (allowedGroup !== 'onboarding' && !isOnboarded && profile.role !== 'admin') {
    return <LoadingView />;
  }

  return <>{children}</>;
}
