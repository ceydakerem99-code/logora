import type { PublicSpeakingMode } from './types';
import type { SimulationScenario } from './simulation/types';
import { SIMULATION_CONFIGS, getSimulationConfig } from './simulation/scenarios';

export interface SimulationDefinition {
  id: SimulationScenario;
  title: string;
  description: string;
  setting: string;
  prompts: string[];
  tips: string[];
}

export interface PublicSpeakingDefinition {
  id: PublicSpeakingMode;
  title: string;
  description: string;
  prompts: string[];
  durationMinutes: number;
}

export const SIMULATION_SCENARIOS: SimulationDefinition[] = SIMULATION_CONFIGS.map((c) => ({
  id: c.id,
  title: c.title,
  description: c.description,
  setting: c.setting,
  prompts: [c.opener],
  tips: c.tips,
}));

export const PUBLIC_SPEAKING_MODES: PublicSpeakingDefinition[] = [
  {
    id: 'presentation',
    title: 'Sunum Simülasyonu',
    description: 'Yapılandırılmış sunum pratiği',
    prompts: [
      'Merhaba, bugün sizlere projemizin hedeflerini anlatacağım.',
      'İlk bulgularımız oldukça umut verici. Ekip olarak bu sonuçlardan memnunuz.',
      'Sorularınızı memnuniyetle yanıtlarım. Dinlediğiniz için teşekkür ederim.',
    ],
    durationMinutes: 10,
  },
  {
    id: 'speech_practice',
    title: 'Konuşma Metni Pratiği',
    description: 'Hazır metin üzerinden konuşma',
    prompts: [
      'Günaydın. Bugün hava çok güzel ve kendimi konuşmaya hazır hissediyorum.',
      'Konuşurken her kelimeyi net, anlaşılır ve sakin bir tempoda söylüyorum.',
      'Sesimi dinleyerek telaffuz, tempo ve vurgu kontrolümü geliştiriyorum.',
    ],
    durationMinutes: 8,
  },
  {
    id: 'social_interaction',
    title: 'Sosyal Etkileşim',
    description: 'Günlük sohbet senaryoları',
    prompts: [
      'Merhaba, nasılsınız? Bugün keyfiniz nasıl?',
      'Bu hafta sonu için güzel planlarınız var mı?',
      'Görüşmek güzeldi, iyi günler dilerim.',
    ],
    durationMinutes: 6,
  },
  {
    id: 'confidence_building',
    title: 'Özgüven Geliştirme',
    description: 'Olumlu self-talk ve güven cümleleri',
    prompts: [
      'Bugün sesimi güvenle kullanacağım.',
      'Her cümle bir adım daha ileri götürüyor.',
      'Konuşmam değerli ve duyulmaya değer.',
    ],
    durationMinutes: 5,
  },
];

export function getSimulation(id: SimulationScenario): SimulationDefinition | undefined {
  const config = getSimulationConfig(id);
  if (!config) return undefined;
  return {
    id: config.id,
    title: config.title,
    description: config.description,
    setting: config.setting,
    prompts: [config.opener],
    tips: config.tips,
  };
}

export function getPublicSpeakingMode(id: PublicSpeakingMode): PublicSpeakingDefinition | undefined {
  return PUBLIC_SPEAKING_MODES.find((m) => m.id === id);
}
