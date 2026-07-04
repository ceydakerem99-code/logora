import type { TherapyProfile, TherapyReport, TherapySessionRecord } from './types';
import type { AgeGroup } from '../ageConfig';
import { DISORDER_LABELS, getPathway, getStageForLevel } from './pathways';
import { getMaxTherapyLevel } from './ageRules';

const WEEKDAY_LABELS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

function getPhonemeRankings(profile: TherapyProfile): {
  strongest: { phoneme: string; accuracy: number }[];
  weakest: { phoneme: string; accuracy: number }[];
} {
  const entries = Object.entries(profile.phonemeStats)
    .filter(([, s]) => s.attempts >= 2)
    .map(([phoneme, s]) => ({
      phoneme,
      accuracy: Math.round(s.totalAccuracy / s.attempts),
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  return {
    strongest: entries.slice(0, 3),
    weakest: [...entries].reverse().slice(0, 3),
  };
}

function getWeeklyScores(sessions: TherapySessionRecord[]): number[] {
  const now = new Date();
  const scores = new Array(7).fill(0);
  const counts = new Array(7).fill(0);

  for (const session of sessions) {
    const d = new Date(session.timestamp);
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays < 7) {
      const idx = 6 - diffDays;
      scores[idx] += session.avgScore;
      counts[idx] += 1;
    }
  }

  return scores.map((s, i) => (counts[i] > 0 ? Math.round(s / counts[i]) : 0));
}

function getFluencyTrend(sessions: TherapySessionRecord[], count = 7): number[] {
  return sessions
    .slice(-count)
    .map((s) => s.avgFluency);
}

function getConsistencyTrend(sessions: TherapySessionRecord[], count = 7): number[] {
  return sessions.slice(-count).map((s) => {
    const scores = s.rounds.map((r) => r.score);
    if (scores.length < 2) return s.avgScore;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
    return Math.max(0, Math.round(100 - Math.sqrt(variance)));
  });
}

export function buildTherapyReport(profile: TherapyProfile, ageGroup: AgeGroup): TherapyReport {
  const sessions = profile.sessions;
  const recent = sessions.slice(-10);
  const stage = getStageForLevel(profile.disorder, profile.currentLevel);
  const { strongest, weakest } = getPhonemeRankings(profile);

  const advanceCount = recent.filter((s) => s.advancement === 'advance').length;
  const advancementRate = recent.length > 0 ? Math.round((advanceCount / recent.length) * 100) : 0;

  return {
    overallScore: avg(recent.map((s) => s.avgScore)),
    sessionsCompleted: sessions.length,
    currentLevel: profile.currentLevel,
    maxLevel: getMaxTherapyLevel(ageGroup),
    pathwayStage: stage.id,
    pathwayStageLabel: stage.labelTr,
    disorder: profile.disorder,
    disorderLabel: DISORDER_LABELS[profile.disorder],
    strongestPhonemes: strongest,
    weakestPhonemes: weakest,
    fluencyTrend: getFluencyTrend(sessions),
    consistencyTrend: getConsistencyTrend(sessions),
    retryPattern: avg(recent.map((s) => s.avgRetries)),
    weeklyScores: getWeeklyScores(sessions),
    advancementRate,
    lastSessionDate: sessions.length > 0 ? sessions[sessions.length - 1].timestamp : null,
  };
}

export function getWeekdayLabels(): string[] {
  return WEEKDAY_LABELS;
}

export function mergePhonemeStats(
  existing: TherapyProfile['phonemeStats'],
  phonemeAnalysis: Record<string, number>,
): TherapyProfile['phonemeStats'] {
  const merged = { ...existing };
  for (const [phoneme, accuracy] of Object.entries(phonemeAnalysis)) {
    const prev = merged[phoneme] ?? { phoneme, attempts: 0, totalAccuracy: 0 };
    merged[phoneme] = {
      phoneme,
      attempts: prev.attempts + 1,
      totalAccuracy: prev.totalAccuracy + accuracy,
    };
  }
  return merged;
}

export function getDisorderOptions() {
  return (Object.keys(DISORDER_LABELS) as Array<keyof typeof DISORDER_LABELS>).map((id) => ({
    id,
    label: DISORDER_LABELS[id],
    emoji: getPathway(id).emoji,
  }));
}
