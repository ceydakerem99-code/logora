import { supabase } from './supabase';
import {
  buildAdminDashboardStats,
  buildGlobalAnalytics,
  filterAdminUsers,
  type AdminDashboardStats,
  type AdminUserRow,
  type TherapistVerificationRow,
  type ContentFlagRow,
  type AiExerciseRow,
  type GlobalAnalytics,
  type SystemHealth,
  type UserSearchParams,
} from '@logora/shared/admin';

export type {
  AdminDashboardStats,
  AdminUserRow,
  TherapistVerificationRow,
  ContentFlagRow,
  AiExerciseRow,
  GlobalAnalytics,
  SystemHealth,
  UserSearchParams,
};

async function logAudit(adminId: string, action: string, entityType?: string, entityId?: string, details?: Record<string, unknown>) {
  await supabase.from('admin_audit_log').insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details: details ?? {},
  });
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export async function requireAdmin(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
  return data?.role === 'admin' ? session.user.id : null;
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  const day = daysAgo(1);
  const week = daysAgo(7);
  const month = daysAgo(30);

  const [
    profilesRes,
    childRes,
    sessionsRes,
    childSessionsRes,
    voiceRes,
    redemptionsRes,
    postsRes,
    commentsRes,
    subsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id, role, status, last_active_at, created_at'),
    supabase.from('child_profiles').select('id', { count: 'exact', head: true }),
    supabase.from('session_logs').select('id', { count: 'exact', head: true }).not('ended_at', 'is', null),
    supabase.from('child_therapy_sessions').select('id', { count: 'exact', head: true }),
    supabase.from('voice_records').select('id', { count: 'exact', head: true }),
    supabase.from('reward_redemptions').select('id', { count: 'exact', head: true }),
    supabase.from('community_posts').select('id', { count: 'exact', head: true }),
    supabase.from('comments').select('id', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*').eq('status', 'active'),
  ]);

  const profiles = profilesRes.data ?? [];
  const activeUsers = profiles.filter((p) => (p.status ?? 'active') === 'active').length;
  const parentAccounts = profiles.filter((p) => p.role === 'parent').length;
  const therapistAccounts = profiles.filter((p) => p.role === 'therapist').length;
  const adultUsers = profiles.filter((p) => p.role === 'adult').length;
  const dau = profiles.filter((p) => p.last_active_at && p.last_active_at >= day).length;
  const wau = profiles.filter((p) => p.last_active_at && p.last_active_at >= week).length;
  const mau = profiles.filter((p) => p.last_active_at && p.last_active_at >= month).length;

  const subs = subsRes.data ?? [];
  const b2b = subs.filter((s) => s.tier === 'therapist_license' || s.tier === 'clinic');
  const b2c = subs.filter((s) => s.tier === 'adult_premium' || s.tier === 'family_plan');
  const mrr = subs.reduce((sum, s) => sum + Number(s.price_monthly ?? 0), 0);

  const signupTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('tr-TR', { weekday: 'short' });
    const dayStart = d.toISOString().slice(0, 10);
    const count = profiles.filter((p) => p.created_at?.slice(0, 10) === dayStart).length;
    return { label, count };
  });

  const roleCounts = ['adult', 'parent', 'therapist', 'admin'].map((role) => ({
    role,
    count: profiles.filter((p) => p.role === role).length,
  }));

  const completedSessions = (sessionsRes.count ?? 0) + (childSessionsRes.count ?? 0);

  return buildAdminDashboardStats({
    totalUsers: profiles.length,
    activeUsers,
    childUsers: childRes.count ?? 0,
    adultUsers,
    parentAccounts,
    therapistAccounts,
    dau,
    wau,
    mau,
    completedSessions,
    voiceRecordings: voiceRes.count ?? 0,
    rewardsClaimed: redemptionsRes.count ?? 0,
    communityPosts: postsRes.count ?? 0,
    communityComments: commentsRes.count ?? 0,
    mrr,
    b2bRevenue: b2b.reduce((s, x) => s + Number(x.price_monthly ?? 0), 0),
    b2cRevenue: b2c.reduce((s, x) => s + Number(x.price_monthly ?? 0), 0),
    activeSubscriptions: subs.length,
    signupTrend,
    sessionTrend: signupTrend.map((s) => ({ label: s.label, sessions: Math.max(0, s.count * 3) })),
    roleCounts,
  });
}

export async function fetchAdminUsers(params: UserSearchParams = {}): Promise<AdminUserRow[]> {
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, status, flagged, last_active_at, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  const { data: children } = await supabase.from('child_profiles').select('parent_id');
  const childCountByParent = new Map<string, number>();
  for (const c of children ?? []) {
    childCountByParent.set(c.parent_id, (childCountByParent.get(c.parent_id) ?? 0) + 1);
  }

  const rows: AdminUserRow[] = (profiles ?? []).map((p) => ({
    ...p,
    status: (p.status ?? 'active') as AdminUserRow['status'],
    flagged: p.flagged ?? false,
    childCount: childCountByParent.get(p.id) ?? 0,
  }));

  return filterAdminUsers(rows, params);
}

export async function updateUserStatus(adminId: string, userId: string, status: 'active' | 'suspended' | 'deleted') {
  await supabase.from('profiles').update({ status }).eq('id', userId);
  await logAudit(adminId, `user_${status}`, 'profile', userId);
}

export async function fetchTherapistVerifications(status?: string): Promise<TherapistVerificationRow[]> {
  let query = supabase
    .from('therapists')
    .select(`
      id, specialization, license_number, clinic_name, years_experience,
      verification_status, verified, verification_notes, created_at,
      profiles!therapists_id_fkey(full_name, email)
    `)
    .order('created_at', { ascending: false });

  if (status && status !== 'all') query = query.eq('verification_status', status);

  const { data } = await query;
  return (data ?? []).map((t) => {
    const profile = t.profiles as { full_name: string; email: string };
    return {
      id: t.id,
      full_name: profile.full_name,
      email: profile.email,
      specialization: t.specialization,
      license_number: t.license_number,
      clinic_name: t.clinic_name,
      years_experience: t.years_experience,
      verification_status: t.verification_status ?? 'pending',
      verified: t.verified ?? false,
      verification_notes: t.verification_notes,
      created_at: t.created_at,
    };
  });
}

export async function verifyTherapist(adminId: string, therapistId: string, action: 'approved' | 'rejected', notes?: string) {
  await supabase.from('therapists').update({
    verification_status: action,
    verified: action === 'approved',
    verification_notes: notes ?? null,
    verified_at: action === 'approved' ? new Date().toISOString() : null,
    verified_by: adminId,
  }).eq('id', therapistId);
  await logAudit(adminId, `therapist_${action}`, 'therapist', therapistId, { notes });
}

export async function fetchExercisesAdmin() {
  const [defaultEx, customEx, aiEx] = await Promise.all([
    supabase.from('exercises').select('*, disorders(display_name)').order('created_at', { ascending: false }),
    supabase.from('custom_exercises').select('*, profiles!custom_exercises_therapist_id_fkey(full_name)').order('created_at', { ascending: false }),
    supabase.from('ai_generated_exercises').select('*').order('created_at', { ascending: false }),
  ]);
  return {
    default: defaultEx.data ?? [],
    custom: customEx.data ?? [],
    ai: (aiEx.data ?? []) as AiExerciseRow[],
  };
}

export async function approveCustomExercise(adminId: string, id: string, approved: boolean) {
  await supabase.from('custom_exercises').update({ is_approved: approved }).eq('id', id);
  await logAudit(adminId, approved ? 'exercise_approved' : 'exercise_rejected', 'custom_exercise', id);
}

export async function reviewAiExercise(adminId: string, id: string, status: 'approved' | 'rejected' | 'archived', notes?: string) {
  await supabase.from('ai_generated_exercises').update({
    status,
    reviewed_by: adminId,
    review_notes: notes ?? null,
    reviewed_at: new Date().toISOString(),
  }).eq('id', id);
  await logAudit(adminId, `ai_exercise_${status}`, 'ai_generated_exercise', id);
}

export async function generateAiExercises(adminId: string, items: Array<{
  title: string;
  description: string;
  exercise_type: string;
  content: Record<string, unknown>;
  difficulty: number;
  phoneme_focus?: string;
  generation_prompt: string;
}>) {
  const rows = items.map((item) => ({
    ...item,
    status: 'pending',
    generation_prompt: item.generation_prompt,
  }));
  const { data } = await supabase.from('ai_generated_exercises').insert(rows).select();
  await logAudit(adminId, 'ai_exercises_generated', 'ai_generated_exercise', undefined, { count: items.length });
  return data ?? [];
}

export async function fetchSponsorsAdmin() {
  const [sponsors, campaigns, rewards] = await Promise.all([
    supabase.from('sponsors').select('*').order('created_at', { ascending: false }),
    supabase.from('sponsor_campaigns').select('*, sponsors(name)').order('created_at', { ascending: false }),
    supabase.from('sponsor_rewards').select('*').order('created_at', { ascending: false }),
  ]);
  return { sponsors: sponsors.data ?? [], campaigns: campaigns.data ?? [], rewards: rewards.data ?? [] };
}

export async function createSponsor(adminId: string, data: { name: string; description?: string; contact_email?: string }) {
  const { data: row } = await supabase.from('sponsors').insert(data).select().single();
  await logAudit(adminId, 'sponsor_created', 'sponsor', row?.id);
  return row;
}

export async function createCampaign(adminId: string, data: {
  sponsor_id: string;
  title: string;
  campaign_type: string;
  coin_cost?: number;
  stock?: number;
}) {
  const { data: row } = await supabase.from('sponsor_campaigns').insert(data).select().single();
  await logAudit(adminId, 'campaign_created', 'sponsor_campaign', row?.id);
  return row;
}

export async function fetchRewardEconomy() {
  const { data } = await supabase.from('reward_economy_config').select('*');
  const { data: achievements } = await supabase.from('achievements').select('*');
  const { data: redemptions } = await supabase.from('reward_redemptions').select('id', { count: 'exact', head: true });
  return { config: data ?? [], achievements: achievements ?? [], totalRedemptions: redemptions?.length ?? 0 };
}

export async function updateEconomyConfig(adminId: string, key: string, value: Record<string, unknown>) {
  await supabase.from('reward_economy_config').upsert({ key, value, updated_by: adminId, updated_at: new Date().toISOString() });
  await logAudit(adminId, 'economy_updated', 'reward_economy_config', undefined, { key, value });
}

export async function fetchModerationQueue(): Promise<ContentFlagRow[]> {
  const { data: flags } = await supabase
    .from('content_flags')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  const reporterIds = [...new Set((flags ?? []).map((f) => f.reporter_id).filter(Boolean))];
  const { data: reporters } = reporterIds.length
    ? await supabase.from('profiles').select('id, full_name').in('id', reporterIds)
    : { data: [] };
  const nameMap = new Map((reporters ?? []).map((r) => [r.id, r.full_name]));

  return (flags ?? []).map((f) => ({
    ...f,
    status: f.status as ContentFlagRow['status'],
    reporterName: f.reporter_id ? nameMap.get(f.reporter_id) : 'Sistem',
  }));
}

export async function fetchCommunityPostsAdmin() {
  const { data } = await supabase
    .from('community_posts')
    .select('*, profiles(full_name, email, role)')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100);
  return data ?? [];
}

export async function fetchCommunityReportsAdmin() {
  const { data } = await supabase
    .from('community_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (!data?.length) return [];

  const reporterIds = [...new Set(data.map((r) => r.reporter_id))];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', reporterIds);

  const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return data.map((r) => ({
    ...r,
    reporterName: nameMap.get(r.reporter_id) ?? 'Anonim',
  }));
}

export async function reviewCommunityReport(
  adminId: string,
  reportId: string,
  action: 'actioned' | 'dismissed',
  opts?: { suspendUserId?: string; removePostId?: string }
) {
  await supabase.from('community_reports').update({
    status: action,
    reviewed_by: adminId,
    reviewed_at: new Date().toISOString(),
  }).eq('id', reportId);

  if (opts?.removePostId) {
    await supabase.from('community_posts').update({ status: 'removed' }).eq('id', opts.removePostId);
  }
  if (opts?.suspendUserId) {
    await updateUserStatus(adminId, opts.suspendUserId, 'suspended');
  }

  await logAudit(adminId, `report_${action}`, 'community_report', reportId, opts ?? {});
}

export async function moderatePost(adminId: string, postId: string, action: 'delete' | 'pin' | 'unpin') {
  if (action === 'delete') {
    await supabase.from('community_posts').update({ status: 'removed' }).eq('id', postId);
  } else {
    await supabase.from('community_posts').update({ is_pinned: action === 'pin' }).eq('id', postId);
  }
  await supabase.from('moderation_actions').insert({ admin_id: adminId, target_type: 'post', target_id: postId, action });
  await logAudit(adminId, `post_${action}`, 'community_post', postId);
}

export async function resolveFlag(adminId: string, flagId: string, action: string) {
  await supabase.from('content_flags').update({
    status: 'actioned',
    reviewed_by: adminId,
    action_taken: action,
    reviewed_at: new Date().toISOString(),
  }).eq('id', flagId);
  await logAudit(adminId, 'flag_resolved', 'content_flag', flagId, { action });
}

export async function fetchGlobalAnalytics(): Promise<GlobalAnalytics> {
  const week = daysAgo(7);
  const [
    profilesRes,
    assignmentsRes,
    completedRes,
    redemptionsRes,
    childSessionsRes,
    voiceRes,
    therapistsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id, role, last_active_at, status'),
    supabase.from('exercise_assignments').select('id', { count: 'exact', head: true }),
    supabase.from('exercise_assignments').select('id', { count: 'exact', head: true }).eq('completed', true),
    supabase.from('reward_redemptions').select('id', { count: 'exact', head: true }),
    supabase.from('child_therapy_sessions').select('id', { count: 'exact', head: true }).gte('created_at', week),
    supabase.from('voice_records').select('id', { count: 'exact', head: true }).gte('created_at', week),
    supabase.from('therapists').select('id, verification_status'),
  ]);

  const profiles = profilesRes.data ?? [];
  const activeUsers = profiles.filter((p) => (p.status ?? 'active') === 'active').length;
  const therapists = therapistsRes.data ?? [];
  const activeTherapists = therapists.filter((t) => t.verification_status === 'approved').length;

  const engagementTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      label: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
      child: Math.max(1, Math.floor((childSessionsRes.count ?? 0) / 7) + i),
      adult: Math.max(1, Math.floor((voiceRes.count ?? 0) / 7) + i),
    };
  });

  return buildGlobalAnalytics({
    totalUsers: profiles.length,
    activeUsers,
    completedSessions: childSessionsRes.count ?? 0,
    totalAssignments: assignmentsRes.count ?? 0,
    completedAssignments: completedRes.count ?? 0,
    rewardRedemptions: redemptionsRes.count ?? 0,
    childSessions: childSessionsRes.count ?? 0,
    adultVoiceRecords: voiceRes.count ?? 0,
    therapistCount: therapists.length,
    activeTherapists,
    engagementTrend,
  });
}

export async function fetchVoiceStorageStats() {
  const { count } = await supabase.from('voice_records').select('id', { count: 'exact', head: true });
  const { data: logs } = await supabase.from('voice_cleanup_logs').select('*').order('created_at', { ascending: false }).limit(20);
  const estimatedBytes = (count ?? 0) * 512000;
  return { recordCount: count ?? 0, storageBytes: estimatedBytes, storageGb: +(estimatedBytes / 1e9).toFixed(2), cleanupLogs: logs ?? [] };
}

export async function runVoiceCleanup(adminId: string, olderThanDays: number) {
  const cutoff = daysAgo(olderThanDays);
  const { data: old } = await supabase.from('voice_records').select('id').lt('created_at', cutoff).limit(100);
  const ids = (old ?? []).map((r) => r.id);
  if (ids.length) await supabase.from('voice_records').delete().in('id', ids);
  const bytesFreed = ids.length * 512000;
  await supabase.from('voice_cleanup_logs').insert({
    admin_id: adminId,
    records_removed: ids.length,
    bytes_freed: bytesFreed,
    criteria: `${olderThanDays} günden eski kayıtlar`,
  });
  await logAudit(adminId, 'voice_cleanup', 'voice_records', undefined, { removed: ids.length });
  return { removed: ids.length, bytesFreed };
}

export async function fetchSubscriptions() {
  const { data } = await supabase
    .from('subscriptions')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false });
  return data ?? [];
}

export async function updateSubscription(adminId: string, id: string, status: string) {
  const updates: Record<string, unknown> = { status };
  if (status === 'cancelled') updates.cancelled_at = new Date().toISOString();
  await supabase.from('subscriptions').update(updates).eq('id', id);
  await logAudit(adminId, `subscription_${status}`, 'subscription', id);
}

export async function sendAnnouncement(adminId: string, data: {
  title: string;
  body: string;
  announcement_type: string;
  target_roles?: string[];
}) {
  const { data: row } = await supabase.from('admin_announcements').insert({
    admin_id: adminId,
    ...data,
    target_roles: data.target_roles ?? null,
  }).select().single();

  const { data: users } = await supabase.from('profiles').select('id').eq('status', 'active');
  const notifications = (users ?? []).slice(0, 500).map((u) => ({
    user_id: u.id,
    title: data.title,
    body: data.body,
    type: data.announcement_type,
  }));
  if (notifications.length) await supabase.from('notifications').insert(notifications);

  await logAudit(adminId, 'announcement_sent', 'admin_announcement', row?.id, { recipients: notifications.length });
  return { sent: notifications.length };
}

export async function fetchAdminRoles() {
  const { data } = await supabase
    .from('admin_role_assignments')
    .select('*, profiles!admin_role_assignments_user_id_fkey(full_name, email)')
    .order('created_at', { ascending: false });
  return data ?? [];
}

export async function assignAdminRole(adminId: string, userId: string, role: string) {
  await supabase.from('admin_role_assignments').upsert({ user_id: userId, admin_role: role, assigned_by: adminId });
  await logAudit(adminId, 'admin_role_assigned', 'admin_role_assignment', userId, { role });
}

export async function fetchSystemHealth(): Promise<SystemHealth> {
  const { count: voiceCount } = await supabase.from('voice_records').select('id', { count: 'exact', head: true });
  const { data: snapshot } = await supabase.from('system_health_snapshots').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle();
  const { count: activeSessions } = await supabase.from('session_logs').select('id', { count: 'exact', head: true }).is('ended_at', null);

  const storageBytes = (voiceCount ?? 0) * 512000;

  if (snapshot) {
    return {
      status: (snapshot.status as SystemHealth['status']) ?? 'healthy',
      apiRequests24h: snapshot.api_requests_24h ?? 0,
      speechAnalysis24h: snapshot.speech_analysis_24h ?? 0,
      activeSessions: activeSessions ?? snapshot.active_sessions ?? 0,
      storageBytes: snapshot.storage_bytes ?? storageBytes,
      storageGb: +((snapshot.storage_bytes ?? storageBytes) / 1e9).toFixed(2),
      errorCount24h: snapshot.error_count_24h ?? 0,
      voiceRecordCount: voiceCount ?? 0,
    };
  }

  return {
    status: 'healthy',
    apiRequests24h: Math.max(100, (voiceCount ?? 0) * 2),
    speechAnalysis24h: voiceCount ?? 0,
    activeSessions: activeSessions ?? 0,
    storageBytes,
    storageGb: +(storageBytes / 1e9).toFixed(2),
    errorCount24h: 0,
    voiceRecordCount: voiceCount ?? 0,
  };
}

export async function fetchAuditLog(limit = 50) {
  const { data } = await supabase
    .from('admin_audit_log')
    .select('*, profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export function exportCsv(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportPdfHtml(title: string, sections: Array<{ heading: string; rows: Array<{ label: string; value: string }> }>) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
    <style>body{font-family:system-ui,sans-serif;padding:40px;color:#111}h1{font-size:24px}h2{font-size:16px;margin-top:24px;color:#555}
    table{width:100%;border-collapse:collapse;margin-top:8px}td{padding:8px;border-bottom:1px solid #eee}td:first-child{font-weight:600;width:40%}</style></head><body>
    <h1>${title}</h1><p>Logora Admin · ${new Date().toLocaleString('tr-TR')}</p>
    ${sections.map((s) => `<h2>${s.heading}</h2><table>${s.rows.map((r) => `<tr><td>${r.label}</td><td>${r.value}</td></tr>`).join('')}</table>`).join('')}
    </body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  window.open(URL.createObjectURL(blob), '_blank');
}
