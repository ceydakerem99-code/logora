/** @deprecated Use lib/adult/simulation instead — kept for backward compatibility */
import type { SimulationScenario } from './simulation/types';
import { getSimulationConfig } from './simulation/scenarios';
import { getUserTurnCount } from './simulation/engine';
import type { SimulationSession } from './simulation/types';

export interface SimulationTurn {
  role: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export interface SimulationContext {
  scenarioId: SimulationScenario;
  turns: SimulationTurn[];
  userTranscript?: string;
}

export function startSimulation(scenarioId: SimulationScenario): SimulationContext {
  const config = getSimulationConfig(scenarioId);
  return {
    scenarioId,
    turns: [{
      role: 'ai',
      text: config?.opener ?? 'Merhaba, başlayalım.',
      timestamp: new Date().toISOString(),
    }],
  };
}

const FOLLOW_UPS: Partial<Record<SimulationScenario, string[]>> = {
  job_interview: ['Güçlü yönünüz nedir?', 'Zorlu bir durumu nasıl yönettiniz?', 'Neden bu pozisyon?'],
  phone_call: ['Hangi gün uygun?', 'İletişim numaranız?', 'Başka yardım?'],
  ordering_food: ['İçecek?', 'Başka bir şey?', 'Afiyet olsun.'],
  meeting_intro: ['Katkınız ne olacak?', 'Deneyimleriniz?', 'Sorularınız?'],
  presentation: ['Ana bulgu?', 'Sonraki adımlar?', 'Sorularınız?'],
  public_speech: ['Özetler misiniz?', 'Detay verir misiniz?', 'Teşekkürler.'],
  customer_service: ['Detay anlatır mısınız?', 'Kayıt oluşturdum.', 'Başka yardım?'],
  doctor_appointment: ['Ne zamandan beri?', 'Başka şikayet?', 'İlaç kullanıyor musunuz?'],
  asking_directions: ['Yürüyerek mi?', 'Tekrar edeyim mi?'],
  hotel_checkin: ['Kaç gece?', 'Kahvaltı dahil mi?', 'Anahtarınız hazır.'],
};

export function respondToUser(context: SimulationContext, userTranscript: string): SimulationContext {
  const followUps = FOLLOW_UPS[context.scenarioId] ?? ['Devam edin lütfen.'];
  const turnIndex = context.turns.filter((t) => t.role === 'ai').length - 1;
  const aiText = userTranscript.trim().length < 8
    ? 'Sizi tam duyamadım, lütfen biraz daha net konuşur musunuz?'
    : followUps[Math.min(turnIndex, followUps.length - 1)] ?? 'Devam edelim.';

  return {
    ...context,
    userTranscript,
    turns: [
      ...context.turns,
      {
        role: 'user',
        text: userTranscript.trim() || '(ses algılanamadı)',
        timestamp: new Date().toISOString(),
      },
      { role: 'ai', text: aiText, timestamp: new Date().toISOString() },
    ],
  };
}

export function scoreSimulation(context: SimulationContext, lastOverallScore: number) {
  const userTurns = context.turns.filter((t) => t.role === 'user');
  const avgLength = userTurns.reduce((n, t) => n + t.text.length, 0) / Math.max(1, userTurns.length);
  const engagement = Math.min(100, Math.round(avgLength * 2 + userTurns.length * 10));
  return {
    overall: Math.round((lastOverallScore + engagement) / 2),
    engagement,
    turnsCompleted: getUserTurnCount({ turns: context.turns } as SimulationSession),
  };
}
