import type { AdultDisorder, AdultGoal } from './types';

export const DISORDER_OPTIONS: { id: AdultDisorder; label: string; description: string }[] = [
  { id: 'articulation', label: 'Artikülasyon', description: 'Ses üretimi ve telaffuz' },
  { id: 'stuttering', label: 'Kekemelik', description: 'Konuşma akıcılığı ve tempo' },
  { id: 'apraxia', label: 'Apraksi', description: 'Motor planlama ve ses dizilimi' },
  { id: 'aphasia', label: 'Afazi', description: 'Dil bulma ve anlama' },
  { id: 'phonological', label: 'Fonolojik', description: 'Ses sistemi düzenlemesi' },
  { id: 'dyslexia', label: 'Disleksi', description: 'Okuma akıcılığı' },
];

export const GOAL_OPTIONS: { id: AdultGoal; label: string; description: string }[] = [
  { id: 'pronunciation', label: 'Telaffuz Geliştirme', description: 'Sesleri daha net üretin' },
  { id: 'fluency', label: 'Akıcılık', description: 'Daha akıcı konuşun' },
  { id: 'speed', label: 'Konuşma Hızı', description: 'Optimal tempo bulun' },
  { id: 'confidence', label: 'Özgüven', description: 'Konuşma güveninizi artırın' },
  { id: 'reading', label: 'Okuma Akıcılığı', description: 'Metinleri akıcı okuyun' },
  { id: 'public_speaking', label: 'Topluluk Önünde Konuşma', description: 'Sunum ve konuşma becerisi' },
];

export function getGoalLabel(goal: AdultGoal): string {
  return GOAL_OPTIONS.find((g) => g.id === goal)?.label ?? goal;
}

export function getDisorderLabel(disorder: AdultDisorder): string {
  return DISORDER_OPTIONS.find((d) => d.id === disorder)?.label ?? disorder;
}
