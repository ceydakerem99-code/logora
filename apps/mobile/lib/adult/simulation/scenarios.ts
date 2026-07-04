import type { SimulationDifficulty, SimulationScenario } from './types';

export interface SimulationScenarioConfig {
  id: SimulationScenario;
  title: string;
  description: string;
  setting: string;
  icon: string;
  aiRole: string;
  systemPrompt: string;
  opener: string;
  tips: string[];
  tags: string[];
}

const BASE_RULES = `
Kurallar:
- Türkçe konuş.
- Kısa, doğal cümleler kullan (1-3 cümle).
- Terapist değilsin; senaryodaki karakter olarak kal.
- Kullanıcının söylediklerine doğrudan tepki ver, ezber metin okuma.
- Gerekirse nazikçe netleştirme iste.
- Her yanıtta en fazla bir soru sor.
`.trim();

export const SIMULATION_CONFIGS: SimulationScenarioConfig[] = [
  {
    id: 'job_interview',
    title: 'İş Görüşmesi',
    description: 'Profesyonel mülakat simülasyonu',
    setting: 'Ofis · Görüşme odası',
    icon: 'briefcase',
    aiRole: 'İK mülakatçısı',
    opener: 'Merhaba, görüşmeye hoş geldiniz. Lütfen kendinizi kısaca tanıtır mısınız?',
    tips: ['Kısa cevaplar', 'Göz teması', 'Somut örnekler verin'],
    tags: ['business', 'confidence'],
    systemPrompt: `${BASE_RULES}\nSen deneyimli bir İK mülakatçısısın. Sıcak ama profesyonel ol. Tanıtım, güçlü yönler, zorluklar ve motivasyon soruları sor.`,
  },
  {
    id: 'ordering_food',
    title: 'Yemek Siparişi',
    description: 'Restoranda sipariş verme',
    setting: 'Restoran',
    icon: 'restaurant',
    aiRole: 'Garson',
    opener: 'Merhaba, hoş geldiniz. Masanız hazır, menüyü inceleyebilirsiniz. Ne almak istersiniz?',
    tips: ['Menü soruları sorun', 'Siparişi netleştirin', 'Teşekkür edin'],
    tags: ['daily', 'social'],
    systemPrompt: `${BASE_RULES}\nSen samimi bir restoran garsonusun. Karşılama, sipariş alma, değişiklik, öneri ve hesap akışını yönet.`,
  },
  {
    id: 'phone_call',
    title: 'Telefon Görüşmesi',
    description: 'Net ve güvenli telefon iletişimi',
    setting: 'Telefon hattı',
    icon: 'call',
    aiRole: 'Telefon görüşmesi karşı taraf',
    opener: 'Merhaba, [Kurum Adı] danışma hattı. Size nasıl yardımcı olabilirim?',
    tips: ['Yavaş konuşun', 'Numarayı tekrarlayın', 'Net kapanış yapın'],
    tags: ['clarity', 'speed'],
    systemPrompt: `${BASE_RULES}\nTelefon görüşmesi simülasyonu. Karşı taraf ses tonunu duyamaz; net ve kısa konuş. Randevu, bilgi veya talep senaryosu yürüt.`,
  },
  {
    id: 'meeting_intro',
    title: 'Toplantı Tanıtımı',
    description: 'Ekip toplantısında kendinizi tanıtın',
    setting: 'Toplantı odası',
    icon: 'people',
    aiRole: 'Toplantı moderatörü',
    opener: 'Toplantıya hoş geldiniz. Lütfen kendinizi ve rolünüzü kısaca tanıtın.',
    tips: ['İsim + rol', 'Katkınızı belirtin', 'Kısa tutun'],
    tags: ['business', 'fluency'],
    systemPrompt: `${BASE_RULES}\nSen toplantı moderatörüsün. Tanıtım sonrası katkı, deneyim ve sorular yönelt.`,
  },
  {
    id: 'presentation',
    title: 'Sunum Pratiği',
    description: 'Sunum + soru-cevap simülasyonu',
    setting: 'Sunum odası',
    icon: 'easel',
    aiRole: 'Sunum dinleyicisi',
    opener: 'Sunumunuza hazır mısınız? Dinleyiciler salonda. Girişinizi yapabilirsiniz.',
    tips: ['Giriş net olsun', 'Duraklayın', 'Sorulara sakin yanıt verin'],
    tags: ['public_speaking', 'confidence'],
    systemPrompt: `${BASE_RULES}\nSunum dinleyicisisin. Ara sorular, kesinti simülasyonu ve kapanış geri bildirimi ver. Uzun yanıtları bölerek soru sor.`,
  },
  {
    id: 'customer_service',
    title: 'Müşteri Hizmetleri',
    description: 'Profesyonel destek görüşmesi',
    setting: 'Çağrı merkezi',
    icon: 'headset',
    aiRole: 'Müşteri temsilcisi',
    opener: 'Merhaba, müşteri hizmetlerine ulaştınız. Size nasıl yardımcı olabilirim?',
    tips: ['Sorunu net anlatın', 'Sabırlı kalın', 'Referans numarası isteyin'],
    tags: ['business', 'clarity'],
    systemPrompt: `${BASE_RULES}\nMüşteri temsilcisisin. Empati kur, bilgi topla, çözüm öner, kapanış yap.`,
  },
  {
    id: 'doctor_appointment',
    title: 'Doktor Randevusu',
    description: 'Sağlık görüşmesi simülasyonu',
    setting: 'Klinik',
    icon: 'medkit',
    aiRole: 'Doktor',
    opener: 'Merhaba, hoş geldiniz. Bugün sizi dinleyeceğim. Şikayetinizi anlatır mısınız?',
    tips: ['Belirtileri sırayla anlatın', 'Süreyi belirtin', 'Sorular sorun'],
    tags: ['health', 'clarity'],
    systemPrompt: `${BASE_RULES}\nDoktorsun. Belirti, süre, geçmiş ve takip soruları sor. Sakin ve profesyonel kal.`,
  },
  {
    id: 'asking_directions',
    title: 'Yol Sorma',
    description: 'Yön tarifi alma pratiği',
    setting: 'Şehir merkezi',
    icon: 'navigate',
    aiRole: 'Yerel sakin',
    opener: 'Merhaba, bir şey mi sormak istiyorsunuz?',
    tips: ['Hedefi net söyleyin', 'Tekrar ettirin', 'Teşekkür edin'],
    tags: ['daily', 'social'],
    systemPrompt: `${BASE_RULES}\nYardımsever bir yabancısın. Yol tarifi ver, netleştirme iste, alternatif rota öner.`,
  },
  {
    id: 'hotel_checkin',
    title: 'Otel Check-in',
    description: 'Resepsiyon görüşmesi',
    setting: 'Otel lobisi',
    icon: 'bed',
    aiRole: 'Resepsiyonist',
    opener: 'Merhaba, otele hoş geldiniz. Rezervasyon adınız nedir?',
    tips: ['Rezervasyon bilgisi', 'Oda tercihi', 'Check-out saati sorun'],
    tags: ['travel', 'social'],
    systemPrompt: `${BASE_RULES}\nOtel resepsiyonistisin. Kimlik, rezervasyon, oda tercihi ve ek hizmetler hakkında konuş.`,
  },
  {
    id: 'public_speech',
    title: 'Halka Açık Konuşma',
    description: 'Sanal izleyici önünde konuşma',
    setting: 'Konferans salonu',
    icon: 'megaphone',
    aiRole: 'Virtual audience moderator',
    opener: 'Mikrofon sizde. Birkaç cümleyle konuya giriş yapabilir misiniz?',
    tips: ['Güçlü açılış', 'Mesaj net olsun', 'Kapanışta teşekkür'],
    tags: ['public_speaking', 'confidence'],
    systemPrompt: `${BASE_RULES}\nKonferans moderatörüsün. Uzun konuşma dinle, ara sorular sor, izleyici tepkisi simüle et (alkış, soru).`,
  },
];

export function getSimulationConfig(id: SimulationScenario): SimulationScenarioConfig | undefined {
  return SIMULATION_CONFIGS.find((s) => s.id === id);
}

export function difficultyPrompt(difficulty: SimulationDifficulty): string {
  const map: Record<SimulationDifficulty, string> = {
    easy: 'Kolay mod: yavaş, destekleyici, basit sorular. Kullanıcıyı cesaretlendir.',
    medium: 'Orta mod: doğal tempo, gerçekçi takip soruları.',
    hard: 'Zor mod: detaylı takip, beklenmedik sorular, zaman baskısı hissi.',
    expert: 'Uzman mod: yüksek baskı, kesinti, zorlayıcı geri bildirim, profesyonel beklenti.',
  };
  return map[difficulty];
}
