import type { AdultAchievement, AdultSessionRecord, AdultStats } from './types';

export const ADULT_ACHIEVEMENTS: Omit<AdultAchievement, 'unlockedAt'>[] = [
  { id: 'first_week', title: 'İlk Hafta Tamamlandı', description: '7 gün üst üste pratik', icon: 'calendar' },
  { id: 'sessions_10', title: '10 Seans Tamamlandı', description: '10 terapi seansı', icon: 'checkmark-done' },
  { id: 'sessions_30', title: '30 Seans Tamamlandı', description: '30 terapi seansı', icon: 'ribbon' },
  { id: 'pronunciation_master', title: 'Telaffuz Ustası', description: 'Telaffuz skoru %85+', icon: 'mic' },
  { id: 'fluency_builder', title: 'Akıcılık Geliştirici', description: 'Akıcılık skoru %80+', icon: 'pulse' },
  { id: 'confidence_booster', title: 'Özgüven Artırıcı', description: '5 başarılı konuşma seansı', icon: 'shield-checkmark' },
  { id: 'story_reader', title: 'Hikaye Okuyucu', description: '3 okuma seansı tamamlandı', icon: 'book' },
  { id: 'streak_7', title: '7 Gün Serisi', description: '7 günlük seri', icon: 'flame' },
  { id: 'streak_30', title: '30 Gün Serisi', description: '30 günlük seri', icon: 'trophy' },
  { id: 'challenge_7', title: '7 Günlük Meydan Okuma', description: '7 günlük meydan okumayı tamamladı', icon: 'flag' },
  { id: 'challenge_14', title: '14 Günlük Meydan Okuma', description: '14 günlük meydan okumayı tamamladı', icon: 'ribbon' },
  { id: 'challenge_30', title: '30 Günlük Meydan Okuma', description: '30 günlük meydan okumayı tamamladı', icon: 'medal' },
  { id: 'speaking_60', title: '60 Dakika Konuşma', description: 'Toplam 60 dakika konuşma pratiği', icon: 'time' },
  { id: 'streak_growth', title: 'Seri Büyümesi', description: 'Seriniz 14 günü geçti', icon: 'trending-up' },
];

export function evaluateAchievements(
  stats: AdultStats,
  sessions: AdultSessionRecord[],
  existing: AdultAchievement[],
  completedChallenges: { type: string; completed: boolean }[] = [],
): AdultAchievement[] {
  const unlocked = new Map(existing.filter((a) => a.unlockedAt).map((a) => [a.id, a]));
  const now = new Date().toISOString();
  const results: AdultAchievement[] = ADULT_ACHIEVEMENTS.map((def) => {
    const prev = unlocked.get(def.id);
    if (prev?.unlockedAt) return prev;

    let shouldUnlock = false;
    switch (def.id) {
      case 'sessions_10':
        shouldUnlock = stats.totalSessions >= 10;
        break;
      case 'sessions_30':
        shouldUnlock = stats.totalSessions >= 30;
        break;
      case 'streak_7':
        shouldUnlock = stats.currentStreak >= 7;
        break;
      case 'streak_30':
        shouldUnlock = stats.currentStreak >= 30;
        break;
      case 'first_week':
        shouldUnlock = stats.currentStreak >= 7;
        break;
      case 'pronunciation_master':
        shouldUnlock = sessions.some((s) => s.pronunciationScore >= 85);
        break;
      case 'fluency_builder':
        shouldUnlock = sessions.some((s) => s.fluencyScore >= 80);
        break;
      case 'confidence_booster':
        shouldUnlock = sessions.filter((s) => s.overallScore >= 75).length >= 5;
        break;
      case 'story_reader':
        shouldUnlock = sessions.filter((s) => s.title.toLowerCase().includes('okuma') || s.exerciseType === 'story_reading').length >= 3;
        break;
      case 'challenge_7':
        shouldUnlock = completedChallenges.some((c) => c.type === '7_day' && c.completed);
        break;
      case 'challenge_14':
        shouldUnlock = completedChallenges.some((c) => c.type === '14_day' && c.completed);
        break;
      case 'challenge_30':
        shouldUnlock = completedChallenges.some((c) => c.type === '30_day' && c.completed);
        break;
      case 'speaking_60':
        shouldUnlock = (stats.totalSpeakingMinutes ?? 0) >= 60;
        break;
      case 'streak_growth':
        shouldUnlock = stats.currentStreak >= 14;
        break;
      default:
        break;
    }

    return {
      ...def,
      unlockedAt: shouldUnlock ? now : null,
    };
  });

  return results;
}

export function updateStatsAfterSession(stats: AdultStats, sessionDate: string, durationSeconds = 0): AdultStats {
  const today = sessionDate.slice(0, 10);
  const last = stats.lastSessionDate?.slice(0, 10);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let currentStreak = stats.currentStreak;
  if (last === today) {
    // same day, no streak change
  } else if (last === yesterdayStr) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);

  return {
    ...stats,
    totalSessions: stats.totalSessions + 1,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, currentStreak),
    lastSessionDate: sessionDate,
    weeklySessionCount: stats.weeklySessionCount + 1,
    monthlySessionCount: stats.monthlySessionCount + 1,
    totalSpeakingMinutes: (stats.totalSpeakingMinutes ?? 0) + Math.round(durationSeconds / 60),
    completedLevelIds: stats.completedLevelIds ?? [],
    failedLevelIds: stats.failedLevelIds ?? [],
    levelMastery: stats.levelMastery ?? {},
  };
}
