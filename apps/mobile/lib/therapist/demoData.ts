import type { DisorderType } from '@logora/shared/types/database';
import type { TherapySessionRow } from '@logora/shared/analytics';

/** Demo sessions for therapist UI when cloud data is empty (development). */
export function generateDemoSessions(childId: string, disorder: DisorderType = 'articulation'): TherapySessionRow[] {
  const now = Date.now();
  const sessions: TherapySessionRow[] = [];

  const phonemeSets: Record<DisorderType, Record<string, number>> = {
    articulation: { r: 62, s: 91, k: 78, l: 85, t: 72 },
    stuttering: { r: 70, s: 68, k: 75, l: 80, t: 65 },
    phonological: { r: 55, s: 72, k: 88, l: 60, t: 70 },
    apraxia: { r: 58, s: 65, k: 70, l: 62, t: 68 },
    aphasia: { r: 50, s: 55, k: 60, l: 58, t: 52 },
    dyslexia: { r: 65, s: 70, k: 75, l: 72, t: 68 },
  };

  for (let i = 13; i >= 0; i--) {
    const dayOffset = i * 2 + (childId.charCodeAt(0) % 3);
    const created = new Date(now - dayOffset * 86400000).toISOString();
    const baseScore = 55 + (13 - i) * 2 + (childId.charCodeAt(1) % 10);
    const score = Math.min(95, baseScore + Math.floor(Math.random() * 8));

    sessions.push({
      id: `demo-${childId}-${i}`,
      child_id: childId,
      session_ref: `demo-ref-${i}`,
      game_id: ['bubble-catch', 'rocket-voice', 'crystal-match'][i % 3],
      disorder,
      pathway_stage: score >= 80 ? 'word' : score >= 60 ? 'syllable' : 'letter',
      therapy_level: Math.min(30, 1 + Math.floor((13 - i) / 2)),
      age_group: '6-8',
      avg_score: score,
      avg_pronunciation: score - 5 + (i % 3),
      avg_fluency: score - 3,
      avg_retries: Math.max(0, 3 - Math.floor((13 - i) / 4)),
      advancement: score >= 80 ? 'advance' : score >= 60 ? 'continue_support' : 'repeat',
      duration_seconds: 180 + i * 10,
      rounds: [],
      phoneme_analysis: phonemeSets[disorder],
      created_at: created,
    });
  }

  return sessions;
}

export function generateDemoSnapshot(childId: string) {
  return {
    worlds_completed: 2 + (childId.charCodeAt(0) % 3),
    crystals_collected: 8 + (childId.charCodeAt(1) % 5),
    current_world: 3 + (childId.charCodeAt(2) % 2),
    current_level: 5 + (childId.charCodeAt(0) % 4),
    streak_days: 3 + (childId.charCodeAt(1) % 5),
    engagement_score: 65 + (childId.charCodeAt(2) % 25),
  };
}
