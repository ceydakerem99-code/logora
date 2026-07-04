import type { AdultSessionRecord, AdultStats, AdultAchievement } from './types';
import { aggregatePhonemes, getDetailedProgress } from './analytics';

export function buildTherapistReport(params: {
  userName: string;
  stats: AdultStats;
  sessions: AdultSessionRecord[];
  achievements: AdultAchievement[];
}): string {
  const { userName, stats, sessions, achievements } = params;
  const detail = getDetailedProgress(sessions, stats);
  const phonemes = aggregatePhonemes(sessions);
  const unlocked = achievements.filter((a) => a.unlockedAt);

  const lines = [
    'LOGORA — YETİŞKİN TERAPİ RAPORU',
    `Hasta: ${userName}`,
    `Tarih: ${new Date().toLocaleDateString('tr-TR')}`,
    '',
    '=== ÖZET ===',
    `Toplam seans: ${stats.totalSessions}`,
    `Konuşma dakikası: ${detail.totalSpeakingMinutes}`,
    `Güncel seri: ${stats.currentStreak} gün`,
    `En uzun seri: ${stats.longestStreak} gün`,
    '',
    '=== İYİLEŞME ===',
    `Telaffuz: %${detail.pronunciationImprovement >= 0 ? '+' : ''}${detail.pronunciationImprovement}`,
    `Akıcılık: %${detail.fluencyImprovement >= 0 ? '+' : ''}${detail.fluencyImprovement}`,
    `Tutarlılık: %${detail.consistencyScore}`,
    '',
    '=== FONEM ANALİZİ ===',
    ...phonemes.slice(0, 8).map((p) => `${p.phoneme.toUpperCase()}: %${p.accuracy} (${p.attempts} deneme)`),
    '',
    '=== SON 5 SEANS ===',
    ...sessions.slice(0, 5).map((s) =>
      `${new Date(s.timestamp).toLocaleDateString('tr-TR')} — ${s.title}: %${s.overallScore} (T:${s.pronunciationScore} A:${s.fluencyScore})`,
    ),
    '',
    '=== ROZETLER ===',
    unlocked.length ? unlocked.map((a) => `• ${a.title}`).join('\n') : 'Henüz rozet yok',
    '',
    detail.encouragement,
    '',
    '— Logora Yetişkin Paneli',
  ];

  return lines.join('\n');
}
