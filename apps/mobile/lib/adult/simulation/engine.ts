import type { AdultGoal, AdultSessionRecord } from '../types';
import type {
  SimulationDifficulty,
  SimulationPersonalization,
  SimulationScenario,
  SimulationSession,
  SimulationTurn,
} from './types';
import { SIMULATION_DIFFICULTY_CONFIG } from './types';
import { getSimulationConfig } from './scenarios';
import { fetchSimulationAIResponse } from './api';
import { aggregatePhonemes } from '../analytics';

export function createSimulationSession(
  scenarioId: SimulationScenario,
  difficulty: SimulationDifficulty = 'medium',
): SimulationSession {
  const config = getSimulationConfig(scenarioId);
  const maxTurns = SIMULATION_DIFFICULTY_CONFIG[difficulty].maxTurns;
  const opener: SimulationTurn = {
    id: `ai-${Date.now()}`,
    role: 'ai',
    text: config?.opener ?? 'Merhaba, başlayalım.',
    timestamp: new Date().toISOString(),
  };

  return {
    id: `sim-${Date.now()}`,
    scenarioId,
    difficulty,
    phase: 'conversation',
    turns: [opener],
    startedAt: new Date().toISOString(),
    maxTurns,
  };
}

export function getCurrentAIPrompt(session: SimulationSession): string {
  const aiTurns = session.turns.filter((t) => t.role === 'ai');
  return aiTurns[aiTurns.length - 1]?.text ?? '';
}

export function getUserTurnCount(session: SimulationSession): number {
  return session.turns.filter((t) => t.role === 'user').length;
}

export function isSessionComplete(session: SimulationSession): boolean {
  return getUserTurnCount(session) >= session.maxTurns;
}

export function buildPersonalization(
  goals: AdultGoal[],
  sessions: AdultSessionRecord[],
): SimulationPersonalization {
  const phonemes = aggregatePhonemes(sessions);
  const weakPhonemes = [...phonemes].reverse().slice(0, 3).map((p) => p.phoneme);
  const weakCategories: string[] = [];
  const recent = sessions.slice(0, 8);
  if (recent.some((s) => s.fluencyScore < 70)) weakCategories.push('fluency');
  if (recent.some((s) => s.pronunciationScore < 70)) weakCategories.push('pronunciation');
  return { goals, weakPhonemes, weakCategories };
}

export async function appendUserTurnAndRespond(params: {
  session: SimulationSession;
  userTranscript: string;
  audioUri?: string | null;
  metrics?: SimulationTurn['metrics'];
  personalization?: SimulationPersonalization;
}): Promise<SimulationSession> {
  const userTurn: SimulationTurn = {
    id: `user-${Date.now()}`,
    role: 'user',
    text: params.userTranscript.trim() || '(ses algılanamadı)',
    timestamp: new Date().toISOString(),
    audioUri: params.audioUri,
    metrics: params.metrics,
    transcript: params.userTranscript,
  };

  const withUser = { ...params.session, turns: [...params.session.turns, userTurn] };

  const aiText = await fetchSimulationAIResponse({
    scenarioId: params.session.scenarioId,
    difficulty: params.session.difficulty,
    turns: withUser.turns,
    userTranscript: params.userTranscript,
    personalization: {
      weakPhonemes: params.personalization?.weakPhonemes,
      goals: params.personalization?.goals,
    },
  });

  const aiTurn: SimulationTurn = {
    id: `ai-${Date.now()}`,
    role: 'ai',
    text: aiText,
    timestamp: new Date().toISOString(),
  };

  return { ...withUser, turns: [...withUser.turns, aiTurn] };
}

export function finalizeSession(
  session: SimulationSession,
  summary: NonNullable<SimulationSession['summary']>,
): SimulationSession {
  return {
    ...session,
    phase: 'summary',
    endedAt: new Date().toISOString(),
    summary,
  };
}
