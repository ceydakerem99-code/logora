import type { SpeechPrompt } from '../../../lib/kids/games';

export type MiniGameAnimationState =
  | 'idle'
  | 'recording'
  | 'analyzing'
  | 'success'
  | 'fail'
  | 'retry';

export interface MiniGameSceneProps {
  prompt: SpeechPrompt;
  animationState: MiniGameAnimationState;
  score: number | null;
  starsThisRound: number;
  roundIndex: number;
  totalRounds: number;
  isRecording: boolean;
  /** 0–1 session progress */
  sessionProgress: number;
}

export interface RoundResult {
  score: number;
  stars: number;
}
