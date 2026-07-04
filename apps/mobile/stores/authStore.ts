import { create } from 'zustand';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { recordLogin, trackSession, checkTherapistVerified } from '../lib/authHelpers';
import type { Profile, UserRole } from '@logora/shared/types/database';

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise
      .then((value) => { clearTimeout(timer); resolve(value); })
      .catch((err) => { clearTimeout(timer); reject(err); });
  });
}

function profileFromUser(user: User): Profile {
  const now = new Date().toISOString();
  return {
    id: user.id,
    full_name: user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'Kullanıcı',
    email: user.email ?? '',
    role: (user.user_metadata?.role as UserRole) ?? 'adult',
    avatar_url: null,
    onboarding_completed: false,
    language: 'tr',
    status: 'active',
    last_active_at: null,
    flagged: false,
    created_at: now,
    updated_at: now,
  };
}

let authListenerRegistered = false;

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isOnboarded: boolean;
  needsRoleSelection: boolean;
  therapistVerified: boolean;

  initialize: () => Promise<void>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithProvider: (provider: 'google' | 'apple') => Promise<void>;
  signOut: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  setRole: (role: UserRole) => Promise<void>;
  setOnboarded: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  changePasswordWithCurrent: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshTherapistStatus: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  isLoading: true,
  isOnboarded: false,
  needsRoleSelection: false,
  therapistVerified: true,

  initialize: async () => {
    try {
      const { data: { session } } = await withTimeout(supabase.auth.getSession(), 3000, 'getSession');
      set({ session });

      if (session?.user) {
        await get().fetchProfile();
        await get().refreshTherapistStatus();
        const { useSubscriptionStore } = await import('./subscriptionStore');
        useSubscriptionStore.getState().load().catch(() => {});
      }
    } catch (error) {
      console.error('Init error:', error);
    } finally {
      set({ isLoading: false });
    }

    if (!authListenerRegistered) {
      authListenerRegistered = true;
      supabase.auth.onAuthStateChange(async (event, session) => {
        set({ session });
        if (session?.user) {
          await get().fetchProfile();
          if (event === 'SIGNED_IN') {
            await recordLogin(session.user.id, 'oauth');
            await trackSession(session.user.id);
            const { useSubscriptionStore } = await import('./subscriptionStore');
            useSubscriptionStore.getState().load().catch(() => {});
          }
        } else {
          set({ profile: null, isOnboarded: false, needsRoleSelection: false, isLoading: false });
          const { useSubscriptionStore } = await import('./subscriptionStore');
          useSubscriptionStore.setState({ subscription: null, entitlements: null });
        }
      });
    }
  },

  signUp: async (email, password, fullName, role) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) throw new Error(error.message);
    if (!data.session) {
      throw new Error('Hesap oluşturuldu. E-posta doğrulaması gerekebilir — giriş yapmayı deneyin.');
    }
    set({ session: data.session });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      await get().fetchProfile();
      if (get().profile) break;
      await new Promise((resolve) => setTimeout(resolve, 400));
    }

    const { profile } = get();
    if (profile && profile.role !== role) {
      await get().setRole(role);
    } else if (role === 'therapist' && data.user) {
      await supabase.from('therapists').upsert({ id: data.user.id }, { onConflict: 'id' });
    }

    if (role === 'therapist') {
      await get().refreshTherapistStatus();
    }

    if (data.user) {
      await recordLogin(data.user.id, 'email');
      await trackSession(data.user.id);
    }
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    set({ session: data.session });
    await get().fetchProfile();
    await get().refreshTherapistStatus();
    if (data.user) {
      await recordLogin(data.user.id, 'email');
      await trackSession(data.user.id);
    }
  },

  signInWithProvider: async (provider) => {
    const { signInWithOAuthProvider } = await import('../lib/authHelpers');
    await signInWithOAuthProvider(provider);
  },

  signOut: async () => {
    set({
      session: null,
      profile: null,
      isOnboarded: false,
      needsRoleSelection: false,
      isLoading: false,
      therapistVerified: true,
    });

    try {
      await withTimeout(supabase.auth.signOut({ scope: 'local' }), 4000, 'signOut');
    } catch (error) {
      console.warn('signOut error:', error);
    }

    try {
      const { useChildStore } = await import('./childStore');
      useChildStore.setState({
        children: [],
        activeChild: null,
        achievements: [],
        userAchievements: [],
        dailyTasks: [],
        userDailyTasks: [],
        isLoading: false,
      });
      const { useSubscriptionStore } = await import('./subscriptionStore');
      useSubscriptionStore.setState({ subscription: null, entitlements: null });
    } catch {
      /* optional stores */
    }
  },

  fetchProfile: async () => {
    let user: User | null = null;
    try {
      const { data: { user: authUser } } = await withTimeout(supabase.auth.getUser(), 5000, 'getUser');
      user = authUser;
    } catch (error) {
      console.error('getUser error:', error);
      return;
    }
    if (!user) return;

    try {
      const { data, error } = await withTimeout(
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        8000,
        'fetchProfile',
      );

      if (data && !error) {
        const profile = data as Profile;
        const needsRole = !user.user_metadata?.role && profile.role === 'adult' && !profile.onboarding_completed;
        set({
          profile,
          isOnboarded: profile.onboarding_completed ?? false,
          needsRoleSelection: needsRole,
        });
        return;
      }
    } catch (error) {
      console.warn('Profile fetch failed:', error);
    }

    const fallback = profileFromUser(user);
    set({
      profile: fallback,
      isOnboarded: fallback.onboarding_completed,
      needsRoleSelection: !user.user_metadata?.role,
    });
  },

  updateProfile: async (updates) => {
    const { session } = get();
    if (!session?.user) return;

    const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);
    if (error) throw error;
    await get().fetchProfile();
  },

  setRole: async (role) => {
    const { session } = get();
    if (!session?.user) return;

    await supabase.auth.updateUser({ data: { role } });
    await supabase.from('profiles').update({ role }).eq('id', session.user.id);
    if (role === 'therapist') {
      await supabase.from('therapists').upsert({ id: session.user.id }, { onConflict: 'id' });
    }
    await get().fetchProfile();
    if (role === 'therapist') {
      await get().refreshTherapistStatus();
    }
    set({ needsRoleSelection: false });
  },

  setOnboarded: async () => {
    await get().updateProfile({ onboarding_completed: true });
    set({ isOnboarded: true });
  },

  resetPassword: async (email) => {
    const redirectTo = 'logora://auth/reset-password';
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  },

  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  changePasswordWithCurrent: async (currentPassword, newPassword) => {
    const { session, profile } = get();
    const email = session?.user?.email ?? profile?.email;
    if (!email) throw new Error('Oturum bulunamadı.');

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });
    if (signInError) throw new Error('Mevcut şifre hatalı.');

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  deleteAccount: async () => {
    const { session, profile } = get();
    if (!session?.user || !profile) return;
    await supabase.from('profiles').update({ status: 'deleted' }).eq('id', profile.id);
    await get().signOut();
  },

  refreshTherapistStatus: async () => {
    const { profile } = get();
    if (!profile || profile.role !== 'therapist') {
      set({ therapistVerified: true });
      return true;
    }
    const verified = await checkTherapistVerified(profile.id);
    set({ therapistVerified: verified });
    return verified;
  },
}));
