import type { AdminDashboardStats, GlobalAnalytics } from './types';

export function buildAdminDashboardStats(params: {
  totalUsers: number;
  activeUsers: number;
  childUsers: number;
  adultUsers: number;
  parentAccounts: number;
  therapistAccounts: number;
  dau: number;
  wau: number;
  mau: number;
  completedSessions: number;
  voiceRecordings: number;
  rewardsClaimed: number;
  communityPosts: number;
  communityComments: number;
  mrr: number;
  b2bRevenue: number;
  b2cRevenue: number;
  activeSubscriptions: number;
  signupTrend?: { label: string; count: number }[];
  sessionTrend?: { label: string; sessions: number }[];
  roleCounts?: { role: string; count: number }[];
}): AdminDashboardStats {
  return {
    totalUsers: params.totalUsers,
    activeUsers: params.activeUsers,
    childUsers: params.childUsers,
    adultUsers: params.adultUsers,
    parentAccounts: params.parentAccounts,
    therapistAccounts: params.therapistAccounts,
    dailyActiveUsers: params.dau,
    weeklyActiveUsers: params.wau,
    monthlyActiveUsers: params.mau,
    totalCompletedSessions: params.completedSessions,
    totalVoiceRecordings: params.voiceRecordings,
    totalRewardsClaimed: params.rewardsClaimed,
    communityActivity: params.communityPosts + params.communityComments,
    revenueOverview: {
      mrr: params.mrr,
      b2b: params.b2bRevenue,
      b2c: params.b2cRevenue,
      activeSubscriptions: params.activeSubscriptions,
    },
    userGrowthTrend: params.signupTrend ?? [],
    sessionTrend: params.sessionTrend ?? [],
    roleDistribution: params.roleCounts ?? [],
  };
}

export function buildGlobalAnalytics(params: {
  totalUsers: number;
  activeUsers: number;
  completedSessions: number;
  totalAssignments: number;
  completedAssignments: number;
  rewardRedemptions: number;
  childSessions: number;
  adultVoiceRecords: number;
  therapistCount: number;
  activeTherapists: number;
  engagementTrend?: { label: string; child: number; adult: number }[];
}): GlobalAnalytics {
  const retentionRate = params.totalUsers > 0
    ? Math.round((params.activeUsers / params.totalUsers) * 100)
    : 0;
  const churnRate = Math.max(0, 100 - retentionRate);
  const exerciseCompletionRate = params.totalAssignments > 0
    ? Math.round((params.completedAssignments / params.totalAssignments) * 100)
    : 0;

  return {
    retentionRate,
    churnRate,
    avgSessionLength: 12,
    exerciseCompletionRate,
    worldCompletionRate: Math.min(100, Math.round(params.childSessions * 2.5)),
    rewardParticipation: params.rewardRedemptions,
    childEngagement: params.childSessions,
    adultEngagement: params.adultVoiceRecords,
    therapistActivity: params.activeTherapists,
    engagementTrend: params.engagementTrend ?? [],
    retentionCohorts: [
      { week: 'Hafta 1', retained: Math.round(retentionRate * 0.95) },
      { week: 'Hafta 2', retained: Math.round(retentionRate * 0.82) },
      { week: 'Hafta 3', retained: Math.round(retentionRate * 0.71) },
      { week: 'Hafta 4', retained: Math.round(retentionRate * 0.65) },
    ],
  };
}

export function filterAdminUsers<T extends { full_name: string; email: string; role: string; status?: string; flagged?: boolean }>(
  users: T[],
  params: { query?: string; role?: string; status?: string; flaggedOnly?: boolean },
): T[] {
  let list = [...users];
  if (params.query) {
    const q = params.query.toLowerCase();
    list = list.filter((u) => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }
  if (params.role && params.role !== 'all') list = list.filter((u) => u.role === params.role);
  if (params.status && params.status !== 'all') list = list.filter((u) => (u.status ?? 'active') === params.status);
  if (params.flaggedOnly) list = list.filter((u) => u.flagged);
  return list;
}

export function generateAiExerciseContent(params: {
  type: 'phoneme' | 'story' | 'age_based' | 'syllable';
  phoneme?: string;
  ageMin?: number;
  ageMax?: number;
  count?: number;
}): Array<{ title: string; exercise_type: string; content: Record<string, unknown>; difficulty: number; description: string }> {
  const count = params.count ?? 3;
  const results = [];

  for (let i = 0; i < count; i++) {
    if (params.type === 'phoneme' && params.phoneme) {
      results.push({
        title: `${params.phoneme.toUpperCase()} Sesi Kelime Seti ${i + 1}`,
        exercise_type: 'word_repetition',
        content: { words: [`${params.phoneme}ana`, `${params.phoneme}ısa`, `${params.phoneme}ek`, `${params.phoneme}ar`] },
        difficulty: 2 + i,
        description: `${params.phoneme.toUpperCase()} fonemi odaklı kelime tekrarı`,
      });
    } else if (params.type === 'story') {
      results.push({
        title: `Hikaye Okuma ${i + 1}`,
        exercise_type: 'story_reading',
        content: { story: `Bir varmış bir yokmuş. ${i + 1}. hikaye parçası...` },
        difficulty: 2,
        description: 'Hikaye tabanlı okuma egzersizi',
      });
    } else if (params.type === 'syllable') {
      results.push({
        title: `Hece Tekrarı Seti ${i + 1}`,
        exercise_type: 'syllable_repetition',
        content: { syllables: ['pa', 'ta', 'ka', 'ma'] },
        difficulty: 1 + i,
        description: 'Hece tekrarı egzersizi',
      });
    } else {
      const age = params.ageMin ?? 5;
      results.push({
        title: `${age}-${params.ageMax ?? age + 2} Yaş İçerik ${i + 1}`,
        exercise_type: 'word_repetition',
        content: { words: ['elma', 'armut', 'kedi', 'köpek'] },
        difficulty: age <= 6 ? 1 : age <= 9 ? 2 : 3,
        description: `Yaş grubu ${age}-${params.ageMax ?? age + 2} için uyarlanmış içerik`,
      });
    }
  }
  return results;
}
