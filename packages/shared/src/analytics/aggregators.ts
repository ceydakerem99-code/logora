import type {
  ChildAnalytics,
  ChartPoint,
  DisorderPathProgress,
  PatientListItem,
  PhonemeScore,
  TherapySessionRow,
  VoiceRecordItem,
} from './types';
import type { DisorderType } from '../types/database';

const DISORDER_LABELS: Record<DisorderType, string> = {
  articulation: 'Artikülasyon',
  stuttering: 'Kekemelik',
  apraxia: 'Apraksi',
  aphasia: 'Afazi',
  phonological: 'Fonolojik',
  dyslexia: 'Disleksi',
};

const WEEKDAY = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}.${d.getMonth() + 1}`;
}

export function aggregatePhonemes(
  sessions: TherapySessionRow[],
  voiceRecords: VoiceRecordItem[],
): PhonemeScore[] {
  const map = new Map<string, { total: number; count: number }>();

  for (const session of sessions) {
    if (session.phoneme_analysis) {
      for (const [phoneme, accuracy] of Object.entries(session.phoneme_analysis)) {
        const prev = map.get(phoneme) ?? { total: 0, count: 0 };
        map.set(phoneme, { total: prev.total + accuracy, count: prev.count + 1 });
      }
    }
    if (session.rounds) {
      for (const round of session.rounds as Array<{ phonemeAnalysis?: Record<string, number> }>) {
        if (round.phonemeAnalysis) {
          for (const [phoneme, accuracy] of Object.entries(round.phonemeAnalysis)) {
            const prev = map.get(phoneme) ?? { total: 0, count: 0 };
            map.set(phoneme, { total: prev.total + accuracy, count: prev.count + 1 });
          }
        }
      }
    }
  }

  for (const record of voiceRecords) {
    if (record.phonemeAnalysis) {
      for (const [phoneme, accuracy] of Object.entries(record.phonemeAnalysis)) {
        const prev = map.get(phoneme) ?? { total: 0, count: 0 };
        map.set(phoneme, { total: prev.total + accuracy, count: prev.count + 1 });
      }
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

export function buildHistory(
  sessions: TherapySessionRow[],
  field: 'avg_pronunciation' | 'avg_fluency' | 'avg_score' | 'avg_retries',
  limit = 14,
): ChartPoint[] {
  return sessions
    .slice(-limit)
    .map((s, i) => ({
      label: formatDateLabel(s.created_at),
      value: (s[field] as number) ?? 0,
      date: s.created_at,
    }));
}

export function buildDailyActivity(sessions: TherapySessionRow[]): ChartPoint[] {
  const now = new Date();
  const counts = new Array(7).fill(0);

  for (const session of sessions) {
    const d = new Date(session.created_at);
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays < 7) {
      counts[6 - diffDays] += 1;
    }
  }

  return counts.map((value, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    return { label: WEEKDAY[d.getDay()], value };
  });
}

export function buildWeeklyActivity(sessions: TherapySessionRow[]): ChartPoint[] {
  const now = new Date();
  const weeks: ChartPoint[] = [];

  for (let w = 3; w >= 0; w--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (w + 1) * 7);
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() - w * 7);

    const count = sessions.filter((s) => {
      const d = new Date(s.created_at);
      return d >= weekStart && d < weekEnd;
    }).length;

    weeks.push({ label: `${4 - w}. Hafta`, value: count });
  }

  return weeks;
}

export function computeStreak(sessions: TherapySessionRow[]): number {
  if (sessions.length === 0) return 0;

  const days = new Set(
    sessions.map((s) => new Date(s.created_at).toISOString().slice(0, 10)),
  );
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
  }

  return streak;
}

export function sessionsThisWeek(sessions: TherapySessionRow[]): number {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  return sessions.filter((s) => new Date(s.created_at) >= weekAgo).length;
}

export function buildDisorderPaths(
  disorder: DisorderType,
  currentLevel: number,
  maxLevel = 30,
): DisorderPathProgress[] {
  const disorders: DisorderType[] = [
    'articulation',
    'stuttering',
    'phonological',
    'apraxia',
    'aphasia',
    'dyslexia',
  ];

  return disorders.map((d) => ({
    disorder: d,
    label: DISORDER_LABELS[d],
    currentLevel: d === disorder ? currentLevel : 0,
    maxLevel,
    stageLabel: d === disorder ? `Seviye ${currentLevel}` : 'Başlanmadı',
    progressPercent: d === disorder ? Math.round((currentLevel / maxLevel) * 100) : 0,
  }));
}

export function buildChildAnalytics(params: {
  childId: string;
  childName: string;
  age: number;
  disorder: DisorderType;
  sessions: TherapySessionRow[];
  voiceRecords: VoiceRecordItem[];
  snapshot?: {
    worlds_completed?: number;
    crystals_collected?: number;
    current_world?: number;
    current_level?: number;
    streak_days?: number;
    engagement_score?: number;
  };
}): ChildAnalytics {
  const { childId, childName, age, disorder, sessions, voiceRecords, snapshot } = params;
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
  const recent = sorted.slice(-10);
  const phonemeList = aggregatePhonemes(sorted, voiceRecords);
  const strongest = phonemeList.filter((p) => p.attempts >= 2).slice(0, 5);
  const weakest = [...phonemeList].filter((p) => p.attempts >= 2).reverse().slice(0, 5);
  const problemSounds = phonemeList.filter((p) => p.attempts >= 3 && p.accuracy < 60);

  const currentLevel = snapshot?.current_level ?? sorted[sorted.length - 1]?.therapy_level ?? 1;
  const streakDays = snapshot?.streak_days ?? computeStreak(sorted);
  const engagementScore =
    snapshot?.engagement_score ??
    Math.min(100, sessionsThisWeek(sorted) * 20 + streakDays * 5);

  const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
  const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
  const firstAvg = avg(firstHalf.map((s) => s.avg_score ?? 0));
  const secondAvg = avg(secondHalf.map((s) => s.avg_score ?? 0));
  const improvementSpeed = secondHalf.length > 0 ? secondAvg - firstAvg : 0;

  let overallTrend: 'improving' | 'stable' | 'declining' = 'stable';
  if (improvementSpeed > 5) overallTrend = 'improving';
  else if (improvementSpeed < -5) overallTrend = 'declining';

  const recentScores = recent.map((s) => s.avg_score ?? 0);
  const olderScores = sorted.slice(-20, -10).map((s) => s.avg_score ?? 0);
  const recentAvg = avg(recentScores);
  const olderAvg = avg(olderScores);

  const improvedPhonemes: PhonemeScore[] = [];
  if (sorted.length >= 4) {
    const early = sorted.slice(0, Math.floor(sorted.length / 2));
    const late = sorted.slice(Math.floor(sorted.length / 2));
    const earlyMap = aggregatePhonemes(early, []);
    const lateMap = aggregatePhonemes(late, []);
    for (const lateP of lateMap) {
      const earlyP = earlyMap.find((e) => e.phoneme === lateP.phoneme);
      if (earlyP && lateP.accuracy - earlyP.accuracy > 10) {
        improvedPhonemes.push({ ...lateP, accuracy: lateP.accuracy - earlyP.accuracy });
      }
    }
    improvedPhonemes.sort((a, b) => b.accuracy - a.accuracy);
  }

  return {
    childId,
    childName,
    age,
    disorder,
    disorderLabel: DISORDER_LABELS[disorder],
    activeTherapyPath: DISORDER_LABELS[disorder],
    currentWorld: snapshot?.current_world ?? 1,
    currentLevel,
    streakDays,
    engagementScore,
    overallProgress: {
      totalSessions: sorted.length,
      worldsCompleted: snapshot?.worlds_completed ?? 0,
      crystalsCollected: snapshot?.crystals_collected ?? 0,
      levelProgression: currentLevel,
    },
    speechPerformance: {
      pronunciationHistory: buildHistory(sorted, 'avg_pronunciation'),
      fluencyHistory: buildHistory(sorted, 'avg_fluency'),
      speedHistory: buildHistory(sorted, 'avg_score'),
      retryPatterns: buildHistory(sorted, 'avg_retries'),
      currentPronunciation: sorted[sorted.length - 1]?.avg_pronunciation ?? 0,
      currentFluency: sorted[sorted.length - 1]?.avg_fluency ?? 0,
      currentSpeed: sorted[sorted.length - 1]?.avg_score ?? 0,
    },
    consistency: {
      dailyActivity: buildDailyActivity(sorted),
      weeklyActivity: buildWeeklyActivity(sorted),
      streakDays,
      sessionsThisWeek: sessionsThisWeek(sorted),
      lastSessionDate: sorted[sorted.length - 1]?.created_at ?? null,
    },
    disorderPaths: buildDisorderPaths(disorder, currentLevel),
    phonemes: {
      all: phonemeList,
      strongest,
      weakest,
      problemSounds,
    },
    insights: {
      improvementSpeed,
      mostImprovedSounds: improvedPhonemes.slice(0, 3),
      mostDifficultSounds: weakest.slice(0, 3),
      engagementLevel: engagementScore,
      rewardMotivationPattern:
        engagementScore >= 70
          ? 'Yüksek ödül motivasyonu — düzenli tamamlama'
          : engagementScore >= 40
            ? 'Orta motivasyon — hedefli teşvik önerilir'
            : 'Düşük motivasyon — kısa görevler ve sık ödüller',
      overallTrend,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function buildPatientListItem(params: {
  linkId: string;
  patientId: string;
  childId: string | null;
  childName: string;
  parentName: string;
  age: number;
  disorder: DisorderType;
  sessions: TherapySessionRow[];
  snapshot?: {
    current_world?: number;
    current_level?: number;
    streak_days?: number;
    engagement_score?: number;
  };
}): PatientListItem {
  const { sessions, snapshot, disorder } = params;
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const streakDays = snapshot?.streak_days ?? computeStreak(sessions);
  const weekSessions = sessionsThisWeek(sessions);

  let streakStatus: PatientListItem['streakStatus'] = 'broken';
  if (streakDays >= 3) streakStatus = 'active';
  else if (streakDays >= 1 || weekSessions >= 1) streakStatus = 'at_risk';

  const recentScores = sorted.slice(0, 5).map((s) => s.avg_score ?? 0);

  return {
    linkId: params.linkId,
    patientId: params.patientId,
    childId: params.childId,
    childName: params.childName,
    parentName: params.parentName,
    age: params.age,
    disorder,
    disorderLabel: DISORDER_LABELS[disorder],
    activeTherapyPath: DISORDER_LABELS[disorder],
    currentWorld: snapshot?.current_world ?? 1,
    currentLevel: snapshot?.current_level ?? sorted[0]?.therapy_level ?? 1,
    streakStatus,
    engagementScore: snapshot?.engagement_score ?? Math.min(100, weekSessions * 25 + streakDays * 5),
    overallScore: avg(recentScores),
    lastSessionDate: sorted[0]?.created_at ?? null,
    sessionsThisWeek: weekSessions,
  };
}

export function getDisorderLabel(disorder: DisorderType): string {
  return DISORDER_LABELS[disorder];
}
