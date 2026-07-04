export type WorldId =
  | 'whisper-forest'
  | 'space-echo'
  | 'bubble-ocean'
  | 'candy-kingdom'
  | 'magic-library'
  | 'dream-mountain'
  | 'reward-island';

export type WorldDifficulty = 'beginner' | 'easy-medium' | 'medium' | 'medium-hard' | 'hard' | 'none';
export type WorldAtmosphere = 'calm' | 'energetic' | 'fluid' | 'joyful' | 'mysterious' | 'epic' | 'celebration';

export interface WorldVisualElement {
  emoji: string;
  /** 0–1 normalized position on scene */
  x: number;
  y: number;
  size: 'sm' | 'md' | 'lg';
  animated?: 'float' | 'pulse' | 'drift';
}

export interface KidsWorld {
  id: WorldId;
  order: number;
  title: string;
  titleEn: string;
  subtitle: string;
  emoji: string;
  skyColors: [string, string, string?];
  groundColor: string;
  accentColor: string;
  fogColor: string;
  unlockLevel: number;
  storyBeat: string;
  purpose: string;
  mechanics: string[];
  difficulty: WorldDifficulty;
  atmosphere: WorldAtmosphere;
  visualElements: WorldVisualElement[];
  environmentDescription: string[];
  /** Map position (% of canvas) */
  mapPosition: { x: number; y: number };
  /** Connected worlds for portal paths */
  connectsTo: WorldId[];
  majorCrystal: {
    id: string;
    name: string;
    emoji: string;
    description: string;
  };
  completionCutscene: string;
  requiredGameWins: number;
  portalEmoji: string;
  isBossWorld?: boolean;
  isRewardHub?: boolean;
}

/** Main story progression order (excludes reward island hub) */
export const STORY_WORLD_ORDER: WorldId[] = [
  'whisper-forest',
  'space-echo',
  'bubble-ocean',
  'candy-kingdom',
  'magic-library',
  'dream-mountain',
];

export const KIDS_WORLDS: KidsWorld[] = [
  {
    id: 'whisper-forest',
    order: 1,
    title: 'Orman Diyarı',
    titleEn: 'Whisper Forest',
    subtitle: 'Kayıp harfler burada saklanır',
    emoji: '🌲',
    skyColors: ['#A7F3D0', '#6EE7B7', '#34D399'],
    groundColor: '#059669',
    accentColor: '#10B981',
    fogColor: 'rgba(167,243,208,0.85)',
    unlockLevel: 1,
    storyBeat: 'Parlayan ağaçların arasında ilk ses kristalleri uyuyor.',
    purpose: 'Harf, ses ve temel tekrar',
    mechanics: ['Fonem keşfi', 'Kristal aktivasyonu', 'Ses eşleştirme'],
    difficulty: 'beginner',
    atmosphere: 'calm',
    environmentDescription: ['Parlayan ağaçlar', 'Uçan ses kristalleri', 'Gizli ses mağaraları', 'Büyülü çimen', 'Minik yaratıklar'],
    visualElements: [
      { emoji: '🌳', x: 0.12, y: 0.55, size: 'lg', animated: 'float' },
      { emoji: '✨', x: 0.35, y: 0.3, size: 'sm', animated: 'pulse' },
      { emoji: '💎', x: 0.7, y: 0.4, size: 'md', animated: 'drift' },
      { emoji: '🦋', x: 0.55, y: 0.65, size: 'sm', animated: 'float' },
      { emoji: '🍄', x: 0.82, y: 0.58, size: 'md', animated: 'pulse' },
    ],
    mapPosition: { x: 18, y: 72 },
    connectsTo: ['space-echo'],
    majorCrystal: {
      id: 'crystal-forest',
      name: 'Orman Fısıltı Kristali',
      emoji: '💚',
      description: 'Tüm harflerin yankısını taşır.',
    },
    completionCutscene: 'Orman yeniden fısıldamaya başladı! İlk büyük ses kristali geri geldi.',
    requiredGameWins: 2,
    portalEmoji: '🌀',
  },
  {
    id: 'space-echo',
    order: 2,
    title: 'Uzay Yankısı',
    titleEn: 'Space Echo',
    subtitle: 'Sesler yıldızlara uzanır',
    emoji: '🚀',
    skyColors: ['#1E1B4B', '#4338CA', '#6366F1'],
    groundColor: '#312E81',
    accentColor: '#818CF8',
    fogColor: 'rgba(30,27,75,0.88)',
    unlockLevel: 2,
    storyBeat: 'Yüzen adalar arasında roketler ses gücüyle yükselir.',
    purpose: 'Uzun ses ve nefes desteği',
    mechanics: ['Roket fırlatma', 'Sürdürülebilir sesler', 'Sesle hareket'],
    difficulty: 'easy-medium',
    atmosphere: 'energetic',
    environmentDescription: ['Yüzen adalar', 'Roketler', 'Yıldızlar', 'Bulutsu bulutları', 'Ses makineleri', 'Kozmik portallar'],
    visualElements: [
      { emoji: '🚀', x: 0.5, y: 0.35, size: 'lg', animated: 'drift' },
      { emoji: '⭐', x: 0.2, y: 0.2, size: 'sm', animated: 'pulse' },
      { emoji: '🌙', x: 0.78, y: 0.18, size: 'md', animated: 'float' },
      { emoji: '🛸', x: 0.65, y: 0.5, size: 'md', animated: 'drift' },
      { emoji: '✨', x: 0.3, y: 0.45, size: 'sm', animated: 'pulse' },
    ],
    mapPosition: { x: 42, y: 28 },
    connectsTo: ['whisper-forest', 'bubble-ocean'],
    majorCrystal: {
      id: 'crystal-space',
      name: 'Yankı Yıldız Kristali',
      emoji: '💜',
      description: 'Uzun seslerin gücünü saklar.',
    },
    completionCutscene: 'Galaksi yeniden yankılanıyor! Yıldız kristali parlıyor.',
    requiredGameWins: 1,
    portalEmoji: '🌌',
  },
  {
    id: 'bubble-ocean',
    order: 3,
    title: 'Baloncuk Okyanusu',
    titleEn: 'Bubble Ocean',
    subtitle: 'Ritim ve akıcılık okyanusu',
    emoji: '🫧',
    skyColors: ['#BAE6FD', '#38BDF8', '#0EA5E9'],
    groundColor: '#0284C7',
    accentColor: '#38BDF8',
    fogColor: 'rgba(186,230,253,0.9)',
    unlockLevel: 3,
    storyBeat: 'Dev baloncuklar arasında ritim kuleleri parlıyor.',
    purpose: 'Ritim ve konuşma akışı',
    mechanics: ['Ritim eşleştirme', 'Konuşma temposu', 'Akış kontrolü'],
    difficulty: 'medium',
    atmosphere: 'fluid',
    environmentDescription: ['Su altı şehirleri', 'Dev baloncuklar', 'Parlayan balıklar', 'Mercan ritim kuleleri', 'Dalga yolları'],
    visualElements: [
      { emoji: '🫧', x: 0.25, y: 0.4, size: 'lg', animated: 'float' },
      { emoji: '🐠', x: 0.6, y: 0.55, size: 'md', animated: 'drift' },
      { emoji: '🪸', x: 0.15, y: 0.65, size: 'md', animated: 'pulse' },
      { emoji: '🫧', x: 0.75, y: 0.35, size: 'sm', animated: 'float' },
      { emoji: '🐚', x: 0.45, y: 0.7, size: 'sm', animated: 'pulse' },
    ],
    mapPosition: { x: 72, y: 48 },
    connectsTo: ['space-echo', 'candy-kingdom'],
    majorCrystal: {
      id: 'crystal-ocean',
      name: 'Dalga Kristali',
      emoji: '💙',
      description: 'Konuşma ritminin kalbini tutar.',
    },
    completionCutscene: 'Okyanus dalgaları konuşmayla dans ediyor! Dalga kristali bulundu.',
    requiredGameWins: 2,
    portalEmoji: '🌊',
  },
  {
    id: 'candy-kingdom',
    order: 4,
    title: 'Şeker Krallığı',
    titleEn: 'Candy Kingdom',
    subtitle: 'Kelime ve cümle krallığı',
    emoji: '🍬',
    skyColors: ['#FBCFE8', '#F472B6', '#EC4899'],
    groundColor: '#DB2777',
    accentColor: '#F472B6',
    fogColor: 'rgba(251,207,232,0.88)',
    unlockLevel: 4,
    storyBeat: 'Şeker yollarında kelime köprüleri kuruluyor.',
    purpose: 'Kelime birleştirme ve cümle kurma',
    mechanics: ['Kelime köprüsü', 'Cümle tamamlama', 'İfade oluşturma'],
    difficulty: 'medium',
    atmosphere: 'joyful',
    environmentDescription: ['Şeker yolları', 'Çikolata köprüler', 'Jöle kaleler', 'Şeker şelaleleri', 'Kurabiye platformları'],
    visualElements: [
      { emoji: '🍭', x: 0.2, y: 0.5, size: 'lg', animated: 'float' },
      { emoji: '🧁', x: 0.55, y: 0.38, size: 'md', animated: 'pulse' },
      { emoji: '🍬', x: 0.78, y: 0.55, size: 'md', animated: 'drift' },
      { emoji: '🍩', x: 0.4, y: 0.68, size: 'sm', animated: 'float' },
    ],
    mapPosition: { x: 28, y: 42 },
    connectsTo: ['bubble-ocean', 'magic-library'],
    majorCrystal: {
      id: 'crystal-candy',
      name: 'Tatlı Kelime Kristali',
      emoji: '💖',
      description: 'Kayıp kelimeleri bir araya getirir.',
    },
    completionCutscene: 'Krallık yeniden gülümsüyor! Tatlı kelime kristali kurtarıldı.',
    requiredGameWins: 1,
    portalEmoji: '🍭',
  },
  {
    id: 'magic-library',
    order: 5,
    title: 'Sihirli Kütüphane',
    titleEn: 'Magic Library',
    subtitle: 'Uçan kitaplar ve yaşayan hikayeler',
    emoji: '📚',
    skyColors: ['#DDD6FE', '#8B5CF6', '#7C3AED'],
    groundColor: '#6D28D9',
    accentColor: '#A78BFA',
    fogColor: 'rgba(221,214,254,0.9)',
    unlockLevel: 5,
    storyBeat: 'Uçan kitaplar eksik kelimeleri arıyor.',
    purpose: 'Okuma ve hikaye tamamlama',
    mechanics: ['Hikaye yeniden kurma', 'Eksik kelime', 'Hafıza okuma'],
    difficulty: 'medium-hard',
    atmosphere: 'mysterious',
    environmentDescription: ['Uçan kitaplar', 'Parlayan harfler', 'Büyülü raflar', 'Yaşayan hikayeler', 'Uçan sayfalar'],
    visualElements: [
      { emoji: '📖', x: 0.3, y: 0.35, size: 'lg', animated: 'float' },
      { emoji: '✨', x: 0.65, y: 0.25, size: 'sm', animated: 'pulse' },
      { emoji: '📜', x: 0.15, y: 0.55, size: 'md', animated: 'drift' },
      { emoji: '🔮', x: 0.8, y: 0.45, size: 'md', animated: 'pulse' },
    ],
    mapPosition: { x: 58, y: 68 },
    connectsTo: ['candy-kingdom', 'dream-mountain'],
    majorCrystal: {
      id: 'crystal-library',
      name: 'Hikaye Kristali',
      emoji: '📘',
      description: 'Tüm masalların sesini korur.',
    },
    completionCutscene: 'Kütüphane yeniden nefes alıyor! Hikaye kristali parladı.',
    requiredGameWins: 1,
    portalEmoji: '📚',
  },
  {
    id: 'dream-mountain',
    order: 6,
    title: 'Rüya Dağı',
    titleEn: 'Dream Mountain',
    subtitle: 'Bulmaca Koruyucusu\'nun evidir',
    emoji: '⛰️',
    skyColors: ['#FDE68A', '#F59E0B', '#D97706'],
    groundColor: '#B45309',
    accentColor: '#FBBF24',
    fogColor: 'rgba(253,230,138,0.88)',
    unlockLevel: 6,
    storyBeat: 'Antik kapılarda Bulmaca Koruyucusu son sınavı bekliyor.',
    purpose: 'Boss mücadeleleri',
    mechanics: ['Uzun konuşma görevleri', 'Çok adımlı bulmacalar', 'Telaffuz boss savaşları'],
    difficulty: 'hard',
    atmosphere: 'epic',
    isBossWorld: true,
    environmentDescription: ['Dev taş bulmacalar', 'Antik kapılar', 'Kristal kuleler', 'Uçan harabeler', 'Koruyucu odaları'],
    visualElements: [
      { emoji: '⛰️', x: 0.5, y: 0.3, size: 'lg', animated: 'pulse' },
      { emoji: '🗿', x: 0.2, y: 0.55, size: 'md', animated: 'float' },
      { emoji: '💎', x: 0.75, y: 0.4, size: 'md', animated: 'pulse' },
      { emoji: '👹', x: 0.55, y: 0.55, size: 'lg', animated: 'drift' },
    ],
    mapPosition: { x: 82, y: 22 },
    connectsTo: ['magic-library'],
    majorCrystal: {
      id: 'crystal-dream',
      name: 'Rüya Ana Kristali',
      emoji: '👑',
      description: 'Tüm seslerin ana kaynağı.',
    },
    completionCutscene: 'Bulmaca Koruyucusu yenildi! Dünya yeniden konuşmaya başladı!',
    requiredGameWins: 1,
    portalEmoji: '⚡',
  },
  {
    id: 'reward-island',
    order: 7,
    title: 'Ödül Adası',
    titleEn: 'Reward Island',
    subtitle: 'Hazine, sürpriz ve kutlama',
    emoji: '🏝️',
    skyColors: ['#FEF08A', '#FACC15', '#FDE047'],
    groundColor: '#CA8A04',
    accentColor: '#FACC15',
    fogColor: 'rgba(254,240,138,0.85)',
    unlockLevel: 1,
    storyBeat: 'Her maceradan sonra ödüllerini burada topla!',
    purpose: 'Ödül ve motivasyon',
    mechanics: ['Coin harcama', 'Ödül toplama', 'Sponsor ödülleri', 'Boyama açma'],
    difficulty: 'none',
    atmosphere: 'celebration',
    isRewardHub: true,
    environmentDescription: ['Hazine kumsalları', 'Oyuncak dükkânları', 'Boyama evleri', 'Gizem mağaraları', 'Ödül ağaçları'],
    visualElements: [
      { emoji: '🏝️', x: 0.5, y: 0.45, size: 'lg', animated: 'float' },
      { emoji: '🎁', x: 0.25, y: 0.55, size: 'md', animated: 'pulse' },
      { emoji: '🌴', x: 0.75, y: 0.5, size: 'md', animated: 'drift' },
      { emoji: '💰', x: 0.4, y: 0.35, size: 'sm', animated: 'pulse' },
    ],
    mapPosition: { x: 50, y: 88 },
    connectsTo: ['whisper-forest'],
    majorCrystal: {
      id: 'crystal-reward',
      name: 'Kutlama Kristali',
      emoji: '🌟',
      description: 'Her başarının ışığını tutar.',
    },
    completionCutscene: 'Adada yeni hazineler seni bekliyor!',
    requiredGameWins: 0,
    portalEmoji: '🏝️',
  },
];

export function getWorld(id: WorldId): KidsWorld {
  return KIDS_WORLDS.find((w) => w.id === id) ?? KIDS_WORLDS[0];
}

export function getNextStoryWorld(currentId: WorldId): WorldId | null {
  const idx = STORY_WORLD_ORDER.indexOf(currentId);
  if (idx < 0 || idx >= STORY_WORLD_ORDER.length - 1) return null;
  return STORY_WORLD_ORDER[idx + 1];
}

export function getStoryWorlds(): KidsWorld[] {
  return STORY_WORLD_ORDER.map((id) => getWorld(id));
}

export const DIFFICULTY_LABELS: Record<WorldDifficulty, string> = {
  beginner: 'Başlangıç',
  'easy-medium': 'Kolay-Orta',
  medium: 'Orta',
  'medium-hard': 'Orta-Zor',
  hard: 'Zor',
  none: 'Keşif',
};

export const ATMOSPHERE_LABELS: Record<WorldAtmosphere, string> = {
  calm: 'Sakin ve sıcak',
  energetic: 'Heyecanlı',
  fluid: 'Akıcı ve müzikal',
  joyful: 'Neşeli',
  mysterious: 'Gizemli',
  epic: 'Destansı',
  celebration: 'Kutlama',
};
