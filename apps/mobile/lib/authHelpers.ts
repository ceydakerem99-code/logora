import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { supabase } from './supabase';

const REDIRECT_URL = Linking.createURL('auth/callback');

export function getOAuthRedirectUrl(): string {
  return REDIRECT_URL;
}

export async function signInWithOAuthProvider(provider: 'google' | 'apple') {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: REDIRECT_URL,
      skipBrowserRedirect: Platform.OS !== 'web',
    },
  });
  if (error) throw error;

  if (data.url && Platform.OS !== 'web') {
    await Linking.openURL(data.url);
  }
  return data;
}

export async function handleOAuthCallback(url: string) {
  const parsed = Linking.parse(url);
  const params = parsed.queryParams ?? {};

  if (params.access_token && params.refresh_token) {
    await supabase.auth.setSession({
      access_token: String(params.access_token),
      refresh_token: String(params.refresh_token),
    });
    return true;
  }

  const code = params.code;
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(String(code));
    if (error) throw error;
    return true;
  }
  return false;
}

export async function recordLogin(userId: string, method: string, deviceLabel?: string) {
  try {
    const { error } = await supabase.rpc('record_user_login', {
      p_user_id: userId,
      p_method: method,
      p_device: deviceLabel ?? `${Platform.OS} device`,
      p_platform: Platform.OS,
    });
    if (error) throw error;
  } catch {
    await supabase
      .from('profiles')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId);
  }
}

export async function trackSession(userId: string, deviceLabel?: string) {
  try {
    const { error } = await supabase.from('user_sessions').insert({
      user_id: userId,
      device_label: deviceLabel ?? `${Platform.OS} device`,
      platform: Platform.OS,
      is_current: true,
      last_active_at: new Date().toISOString(),
    });
    if (error) throw error;
  } catch {
    /* optional table */
  }
}

export async function fetchLoginHistory(userId: string) {
  const { data } = await supabase
    .from('login_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  return data ?? [];
}

export async function fetchActiveSessions(userId: string) {
  const { data } = await supabase
    .from('user_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('last_active_at', { ascending: false })
    .limit(10);
  return data ?? [];
}

export async function checkTherapistVerified(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('therapists')
    .select('verification_status, verified')
    .eq('id', userId)
    .maybeSingle();
  if (!data) return false;
  return data.verification_status === 'approved' || data.verified === true;
}

export async function ensureParentInviteCode(parentId: string): Promise<string> {
  const { data: existing } = await supabase
    .from('parent_invite_codes')
    .select('code')
    .eq('parent_id', parentId)
    .eq('is_active', true)
    .maybeSingle();

  if (existing?.code) return existing.code;

  const code = `LOG-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
  await supabase.from('parent_invite_codes').insert({ parent_id: parentId, code });
  return code;
}

export async function lookupParentByInviteCode(code: string) {
  const { data, error } = await supabase.rpc('get_parent_by_invite_code', { invite_code: code.toUpperCase() });
  if (error || !data?.length) return null;
  return data[0] as { parent_id: string; parent_name: string };
}
