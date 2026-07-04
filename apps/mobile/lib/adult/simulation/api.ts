import { supabase } from '../../supabase';
import type { SimulationDifficulty, SimulationScenario, SimulationTurn } from './types';
import { getSimulationConfig, difficultyPrompt } from './scenarios';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SIM_CHAT_URL = process.env.EXPO_PUBLIC_SIMULATION_API_URL
  ?? `${SUPABASE_URL}/functions/v1/simulation-chat`;

export interface SimulationAIRequest {
  scenarioId: SimulationScenario;
  difficulty: SimulationDifficulty;
  turns: SimulationTurn[];
  userTranscript: string;
  personalization?: { weakPhonemes?: string[]; goals?: string[] };
}

export async function fetchSimulationAIResponse(req: SimulationAIRequest): Promise<string> {
  const config = getSimulationConfig(req.scenarioId);
  if (!config) throw new Error('Senaryo bulunamadı');

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not authenticated');

    const response = await fetch(SIM_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scenario_id: req.scenarioId,
        difficulty: req.difficulty,
        system_prompt: config.systemPrompt,
        difficulty_prompt: difficultyPrompt(req.difficulty),
        ai_role: config.aiRole,
        turns: req.turns.map((t) => ({ role: t.role, text: t.text })),
        user_transcript: req.userTranscript,
        weak_phonemes: req.personalization?.weakPhonemes ?? [],
        goals: req.personalization?.goals ?? [],
      }),
    });

    if (!response.ok) throw new Error(`Simulation API ${response.status}`);
    const data = await response.json();
    if (data.reply?.trim()) return data.reply.trim();
    throw new Error('Empty AI reply');
  } catch {
    return fallbackAIResponse(req);
  }
}

/** Contextual fallback when GPT edge function unavailable */
function fallbackAIResponse(req: SimulationAIRequest): string {
  const config = getSimulationConfig(req.scenarioId)!;
  const transcript = req.userTranscript.trim();
  const userTurns = req.turns.filter((t) => t.role === 'user').length;

  if (transcript.length < 6) {
    return 'Sizi tam duyamadım. Lütfen biraz daha net ve yavaş konuşur musunuz?';
  }

  const lower = transcript.toLowerCase();
  const keywordReplies: [RegExp, string][] = [
    [/teşekkür|sağol|mersi/, 'Rica ederim. Devam edelim.'],
    [/merhaba|selam|günaydın/, 'Merhaba, devam edebiliriz.'],
    [/bilmiyorum|emin değilim/, 'Anlıyorum. Tahmininizi veya düşüncenizi paylaşabilir misiniz?'],
    [/evet|tabii|olur/, 'Harika. Biraz daha detay verir misiniz?'],
    [/hayır|yok|değil/, 'Anladım. Peki alternatif olarak ne düşünürsünüz?'],
  ];

  for (const [pattern, reply] of keywordReplies) {
    if (pattern.test(lower)) return reply;
  }

  const scenarioFollowUps: Record<SimulationScenario, string[]> = {
    job_interview: [
      'Teşekkürler. Bu pozisyon için en güçlü yönünüz nedir?',
      'Zorlu bir durumu nasıl yönettiniz?',
      'Neden bizimle çalışmak istiyorsunuz?',
      'Beş yıl sonra kendinizi nerede görüyorsunuz?',
    ],
    ordering_food: [
      'İçecek tercihiniz var mı?',
      'Başka bir şey ister misiniz?',
      'Alerjiniz veya özel isteğiniz var mı?',
      'Hesabınız hazır, afiyet olsun.',
    ],
    phone_call: [
      'Hangi gün ve saat size uygun?',
      'Adınızı ve iletişim numaranızı alabilir miyim?',
      'Başka bir konuda yardımcı olabilir miyim?',
    ],
    meeting_intro: [
      'Ekibe katkınız ne olacak?',
      'Deneyimlerinizden kısaca bahseder misiniz?',
      'Sorularınız var mı?',
    ],
    presentation: [
      'Ana bulgunuz nedir?',
      'Kısa bir kesinti: bu noktayı özetler misiniz?',
      'Sonraki adımlarınız neler?',
    ],
    customer_service: [
      'Sorunu daha detaylı anlatır mısınız?',
      'Kaydınızı oluşturdum. Başka yardım?',
    ],
    doctor_appointment: [
      'Ne zamandan beri bu belirti var?',
      'Başka şikayetiniz var mı?',
      'Düzenli kullandığınız ilaç var mı?',
    ],
    asking_directions: [
      'Yürüyerek mi gitmek istersiniz?',
      'En yakın durak şurada, tekrar edeyim mi?',
    ],
    hotel_checkin: [
      'Kaç gece kalacaksınız?',
      'Kahvaltı dahil mi tercih edersiniz?',
      'Oda anahtarınız hazır.',
    ],
    public_speech: [
      'Mesajınızı bir cümleyle özetler misiniz?',
      'Dinleyicilerden bir soru geldi: detay verir misiniz?',
      'Teşekkürler, alkışlıyoruz.',
    ],
  };

  const followUps = scenarioFollowUps[req.scenarioId] ?? ['Devam edin lütfen.'];
  const idx = Math.min(userTurns, followUps.length - 1);

  if (req.difficulty === 'expert' && userTurns >= 2) {
    return `Zaman kısıtlı — kısa cevap: ${followUps[idx]}`;
  }

  return followUps[idx] ?? config.opener;
}
