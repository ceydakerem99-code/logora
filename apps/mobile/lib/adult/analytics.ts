import type { VoiceRecord } from '@logora/shared/types/database';
import type { AdultSessionRecord, AdultStats } from './types';

export function voiceRecordToSession(record: VoiceRecord, title?: string): AdultSessionRecord {
  return {
    id: record.id,
    exerciseType: 'voice_exercise',
    title: title ?? record.expected_text ?? 'Ses Egzersizi',
    durationSeconds: record.duration_seconds ?? 0,
    overallScore: record.overall_score ?? 0,
    pronunciationScore: record.pronunciation_score ?? 0,
    fluencyScore: record.fluency_score ?? 0,
    speedScore: record.speed_score ?? 0,
    phonemeAnalysis: record.phoneme_analysis ?? {},
    transcript: record.transcript ?? '',
    timestamp: record.created_at,
  };
}

export function aggregatePhonemes(sessions: AdultSessionRecord[] | null | undefined): { phoneme: string; accuracy: number; attempts: number }[] {
  const list = Array.isArray(sessions) ? sessions : [];
  const map = new Map<string, { total: number; count: number }>();
  for (const s of list) {
    for (const [phoneme, acc] of Object.entries(s.phonemeAnalysis)) {
      const prev = map.get(phoneme) ?? { total: 0, count: 0 };
      map.set(phoneme, { total: prev.total + acc, count: prev.count + 1 });
    }
  }
  return Array.from(map.entries())
    .map(([phoneme, { total, count }]) => ({
      phoneme,
      accuracy: Math.round(total / count),
      attempts: count,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);
}

export function buildWeeklyProgress(sessions: AdultSessionRecord[] | null | undefined): { label: string; value: number }[] {
  const list = Array.isArray(sessions) ? sessions : [];
  const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const now = new Date();
  const result: { label: string; value: number }[] = [];
  const scores = new Array(7).fill(0);
  const counts = new Array(7).fill(0);

  for (const s of list) {
    const d = new Date(s.timestamp);
    const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diff >= 0 && diff < 7) {
      const idx = 6 - diff;
      scores[idx] += s.overallScore;
      counts[idx] += 1;
    }
  }

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    result.push({
      label: days[d.getDay()],
      value: counts[i] > 0 ? Math.round(scores[i] / counts[i]) : 0,
    });
  }

  return result;
}

export function buildMonthlyProgress(sessions: AdultSessionRecord[] | null | undefined): { label: string; value: number }[] {
  const list = Array.isArray(sessions) ? sessions : [];
  const now = new Date();
  const weeks: { label: string; value: number }[] = [];

  for (let w = 3; w >= 0; w--) {
    const start = new Date(now);
    start.setDate(now.getDate() - (w + 1) * 7);
    const end = new Date(now);
    end.setDate(now.getDate() - w * 7);

    const weekSessions = list.filter((s) => {
      const d = new Date(s.timestamp);
      return d >= start && d < end;
    });

    const avg = weekSessions.length
      ? Math.round(weekSessions.reduce((a, s) => a + s.overallScore, 0) / weekSessions.length)
      : 0;

    weeks.push({ label: `${4 - w}. Hf`, value: avg });
  }

  return weeks;
}

export function getOverallScore(sessions: AdultSessionRecord[] | null | undefined): number {
  const list = Array.isArray(sessions) ? sessions : [];
  const recent = list.slice(0, 10);
  if (recent.length === 0) return 0;
  return Math.round(recent.reduce((a, s) => a + s.overallScore, 0) / recent.length);
}

export function getScoreChange(sessions: AdultSessionRecord[] | null | undefined): number {
  const list = Array.isArray(sessions) ? sessions : [];
  if (list.length < 4) return 0;
  const recent = list.slice(0, 3);
  const prior = list.slice(3, 6);
  const recentAvg = recent.reduce((a, s) => a + s.overallScore, 0) / recent.length;
  const priorAvg = prior.reduce((a, s) => a + s.overallScore, 0) / prior.length;
  return Math.round(recentAvg - priorAvg);
}

export function getDetailedProgress(sessions: AdultSessionRecord[] | null | undefined, stats: AdultStats) {
  const list = Array.isArray(sessions) ? sessions : [];
  const recent = list.slice(0, 5);
  const prior = list.slice(5, 10);

  const avg = (arr: AdultSessionRecord[], key: 'pronunciationScore' | 'fluencyScore') =>
    arr.length ? Math.round(arr.reduce((a, s) => a + s[key], 0) / arr.length) : 0;

  const pronunciationImprovement = avg(recent, 'pronunciationScore') - avg(prior, 'pronunciationScore');
  const fluencyImprovement = avg(recent, 'fluencyScore') - avg(prior, 'fluencyScore');

  const weekSessions = list.filter((s) => {
    const d = new Date(s.timestamp);
    const diff = (Date.now() - d.getTime()) / 86400000;
    return diff <= 7;
  });
  const consistencyScore = Math.min(100, Math.round((weekSessions.length / 7) * 100));

  const totalSpeakingMinutes = stats.totalSpeakingMinutes
    ?? Math.round(list.reduce((a, s) => a + s.durationSeconds, 0) / 60);

  const encouragement =
    pronunciationImprovement > 5
      ? 'Telaffuzunuz belirgin şekilde gelişiyor — harika gidiyorsunuz!'
      : stats.currentStreak >= 7
        ? 'Tutarlılığınız güçlü — bu alışkanlık kalıcı sonuçlar getirir.'
        : 'Her seans sesinize yatırım. Küçük adımlar büyük fark yaratır.';

  return {
    pronunciationImprovement,
    fluencyImprovement,
    consistencyScore,
    totalSpeakingMinutes,
    streakGrowth: stats.currentStreak,
    encouragement,
  };
}

export function getMilestoneCards(sessions: AdultSessionRecord[], stats: AdultStats) {
  const milestones: { title: string; subtitle: string; achieved: boolean }[] = [
    { title: 'İlk 10 Seans', subtitle: 'Temel alışkanlık', achieved: stats.totalSessions >= 10 },
    { title: '7 Gün Serisi', subtitle: 'Tutarlı pratik', achieved: stats.currentStreak >= 7 },
    { title: 'Telaffuz %80+', subtitle: 'Güçlü performans', achieved: sessions.some((s) => s.pronunciationScore >= 80) },
    { title: '60 Dakika Konuşma', subtitle: 'Ses dayanıklılığı', achieved: (stats.totalSpeakingMinutes ?? 0) >= 60 },
  ];
  return milestones;
}
