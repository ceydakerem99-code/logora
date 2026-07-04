import type { TherapyGoalId } from './types';
import type { TherapyDisorder } from '../kids/therapy/types';

export interface TherapyGoalOption {
  id: TherapyGoalId;
  label: string;
  emoji: string;
  description: string;
  suggestedDisorder: TherapyDisorder;
}

export const THERAPY_GOAL_OPTIONS: TherapyGoalOption[] = [
  { id: 'pronunciation', label: 'Telaffuz Geliştirme', emoji: '🔤', description: 'Sesleri daha net söyleme', suggestedDisorder: 'articulation' },
  { id: 'fluency', label: 'Akıcılık Artırma', emoji: '🌊', description: 'Konuşma akışını güçlendirme', suggestedDisorder: 'stuttering' },
  { id: 'stuttering', label: 'Kekemelik Azaltma', emoji: '💨', description: 'Nefes ve tempo kontrolü', suggestedDisorder: 'stuttering' },
  { id: 'vocabulary', label: 'Kelime Dağarcığı', emoji: '📚', description: 'Yeni kelimeler öğrenme', suggestedDisorder: 'aphasia' },
  { id: 'reading', label: 'Okuma Becerisi', emoji: '📖', description: 'Kelime ve cümle okuma', suggestedDisorder: 'dyslexia' },
  { id: 'confidence', label: 'Konuşma Özgüveni', emoji: '⭐', description: 'Cesur ve rahat konuşma', suggestedDisorder: 'articulation' },
];

export function goalsToDisorder(goals: TherapyGoalId[]): TherapyDisorder {
  if (goals.includes('stuttering') || goals.includes('fluency')) return 'stuttering';
  if (goals.includes('reading')) return 'dyslexia';
  if (goals.includes('vocabulary')) return 'aphasia';
  return 'articulation';
}

export function getGoalLabel(id: TherapyGoalId): string {
  return THERAPY_GOAL_OPTIONS.find((g) => g.id === id)?.label ?? id;
}
