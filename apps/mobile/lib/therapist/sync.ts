import { supabase } from '../supabase';
import type { TherapySessionRecord, TherapyProfile } from '../kids/therapy/types';

function mergeSessionPhonemes(rounds: TherapySessionRecord['rounds']): Record<string, number> {
  const map = new Map<string, { total: number; count: number }>();
  for (const round of rounds) {
    for (const [phoneme, accuracy] of Object.entries(round.phonemeAnalysis)) {
      const prev = map.get(phoneme) ?? { total: 0, count: 0 };
      map.set(phoneme, { total: prev.total + accuracy, count: prev.count + 1 });
    }
  }
  const result: Record<string, number> = {};
  for (const [phoneme, { total, count }] of map) {
    result[phoneme] = Math.round(total / count);
  }
  return result;
}

export async function syncTherapySessionToCloud(params: {
  childId: string;
  parentId: string;
  session: TherapySessionRecord;
}): Promise<void> {
  const { childId, parentId, session } = params;

  try {
    await supabase.from('child_therapy_sessions').upsert(
      {
        child_id: childId,
        parent_id: parentId,
        session_ref: session.id,
        game_id: session.gameId,
        disorder: session.disorder,
        pathway_stage: session.pathwayStage,
        therapy_level: session.therapyLevel,
        age_group: session.ageGroup,
        avg_score: session.avgScore,
        avg_pronunciation: session.avgPronunciation,
        avg_fluency: session.avgFluency,
        avg_retries: session.avgRetries,
        advancement: session.advancement,
        duration_seconds: session.durationSeconds,
        rounds: session.rounds,
        phoneme_analysis: mergeSessionPhonemes(session.rounds),
        visual_support_level: session.visualSupportLevel,
        created_at: session.timestamp,
      },
      { onConflict: 'child_id,session_ref' },
    );
  } catch (e) {
    console.warn('Therapy session sync failed:', e);
  }
}

export async function syncAnalyticsSnapshot(params: {
  childId: string;
  profile: TherapyProfile;
  worldsCompleted?: number;
  crystalsCollected?: number;
  streakDays?: number;
  currentWorld?: number;
  engagementScore?: number;
}): Promise<void> {
  const { childId, profile } = params;

  try {
    await supabase.from('child_analytics_snapshots').insert({
      child_id: childId,
      disorder: profile.disorder,
      current_level: profile.currentLevel,
      current_stage_index: profile.currentStageIndex,
      phoneme_stats: profile.phonemeStats,
      worlds_completed: params.worldsCompleted ?? 0,
      crystals_collected: params.crystalsCollected ?? 0,
      streak_days: params.streakDays ?? 0,
      engagement_score: params.engagementScore ?? 0,
      current_world: params.currentWorld ?? 1,
      snapshot_data: { recentTaskIds: profile.recentTaskIds },
    });
  } catch (e) {
    console.warn('Analytics snapshot sync failed:', e);
  }
}

export async function syncVoiceRecordMetadata(params: {
  childId: string;
  parentId: string;
  gameId: string;
  expectedText: string;
  transcript: string;
  pronunciationScore: number;
  fluencyScore: number;
  overallScore: number;
  phonemeAnalysis: Record<string, number>;
  audioUri?: string | null;
}): Promise<void> {
  try {
    await supabase.from('voice_records').insert({
      user_id: parentId,
      child_id: params.childId,
      audio_url: params.audioUri ?? null,
      expected_text: params.expectedText,
      transcript: params.transcript,
      pronunciation_score: params.pronunciationScore,
      fluency_score: params.fluencyScore,
      speed_score: params.overallScore,
      overall_score: params.overallScore,
      phoneme_analysis: params.phonemeAnalysis,
    });
  } catch (e) {
    console.warn('Voice record sync failed:', e);
  }
}
