import type { AgeGroup } from './ageConfig';
import type { WorldId } from './worlds';

export type GameId =
  | 'rocket-voice'
  | 'bubble-catch'
  | 'crystal-match'
  | 'word-bridge'
  | 'story-keeper'
  | 'rhythm-run'
  | 'paint-words'
  | 'hidden-chest'
  | 'puzzle-boss'
  | 'lost-letter';

export interface SpeechPrompt {
  expectedText: string;
  displayText: string;
  hint: string;
  examplePronunciation?: string;
}

export interface KidsGameDefinition {
  id: GameId;
  title: string;
  description: string;
  emoji: string;
  worldId: WorldId;
  color: string;
  route: string;
  therapyFocus: string;
  therapyTags: string[];
  unlockLevel: number;
  prompts: Record<AgeGroup, SpeechPrompt[]>;
}

const BASE_PROMPTS = {
  letters: (letter: string, word: string): SpeechPrompt => ({
    expectedText: word,
    displayText: word,
    hint: `"${word}" kelimesini söyle!`,
    examplePronunciation: word,
  }),
  sound: (sound: string): SpeechPrompt => ({
    expectedText: sound.repeat(3),
    displayText: sound.toUpperCase().repeat(3),
    hint: `"${sound.repeat(3)}" sesini uzat!`,
    examplePronunciation: sound.repeat(3),
  }),
};

export const KIDS_GAMES: KidsGameDefinition[] = [
  {
    id: 'rocket-voice',
    title: 'Roket Sesi',
    description: 'Doğru ses roketi yükseltir!',
    emoji: '🚀',
    worldId: 'space-echo',
    color: '#6366F1',
    route: '/(child)/games/rocket-voice',
    therapyFocus: 'Uzun ses · nefes kontrolü',
    therapyTags: ['stuttering', 'articulation'],
    unlockLevel: 1,
    prompts: {
      '3-5': [BASE_PROMPTS.sound('r'), BASE_PROMPTS.sound('s'), BASE_PROMPTS.sound('m')],
      '6-8': [BASE_PROMPTS.sound('rrr'), BASE_PROMPTS.sound('sss'), BASE_PROMPTS.sound('mmm')],
      '9-12': [BASE_PROMPTS.sound('rrrr'), { ...BASE_PROMPTS.sound('fff'), expectedText: 'ffff', displayText: 'FFFF' }],
    },
  },
  {
    id: 'bubble-catch',
    title: 'Baloncuk Yakala',
    description: 'Doğru kelime baloncuğu patlat!',
    emoji: '🫧',
    worldId: 'bubble-ocean',
    color: '#0EA5E9',
    route: '/(child)/games/bubble-catch',
    therapyFocus: 'Kelime tekrarı',
    therapyTags: ['articulation', 'phonological'],
    unlockLevel: 2,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('K', 'Kedi'), BASE_PROMPTS.letters('A', 'Anne'), BASE_PROMPTS.letters('E', 'El')],
      '6-8': [BASE_PROMPTS.letters('R', 'Roket'), BASE_PROMPTS.letters('P', 'Panda'), BASE_PROMPTS.letters('L', 'Lale')],
      '9-12': [BASE_PROMPTS.letters('K', 'Kelebek'), BASE_PROMPTS.letters('R', 'Araba'), BASE_PROMPTS.letters('S', 'Sincap')],
    },
  },
  {
    id: 'crystal-match',
    title: 'Kristal Eşle',
    description: 'Doğru sesle kristali aktif et!',
    emoji: '💎',
    worldId: 'whisper-forest',
    color: '#10B981',
    route: '/(child)/games/crystal-match',
    therapyFocus: 'Harf-ses eşleşmesi',
    therapyTags: ['articulation'],
    unlockLevel: 1,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('A', 'Arı'), BASE_PROMPTS.letters('O', 'Ok'), BASE_PROMPTS.letters('U', 'Uç')],
      '6-8': [BASE_PROMPTS.letters('K', 'Koala'), BASE_PROMPTS.letters('M', 'Muz'), BASE_PROMPTS.letters('T', 'Top')],
      '9-12': [BASE_PROMPTS.letters('R', 'Rüzgar'), BASE_PROMPTS.letters('S', 'Sürahi'), BASE_PROMPTS.letters('L', 'Limon')],
    },
  },
  {
    id: 'word-bridge',
    title: 'Kelime Köprüsü',
    description: 'Cümle kur, köprüyü tamamla!',
    emoji: '🌉',
    worldId: 'candy-kingdom',
    color: '#EC4899',
    route: '/(child)/games/word-bridge',
    therapyFocus: 'Cümle kurma',
    therapyTags: ['aphasia', 'dyslexia'],
    unlockLevel: 4,
    prompts: {
      '3-5': [
        { expectedText: 'Ben mutluyum', displayText: 'Ben mutluyum', hint: 'Cümleyi söyle!', examplePronunciation: 'Ben mutluyum' },
        { expectedText: 'Bu bir elma', displayText: 'Bu bir elma', hint: 'Cümleyi söyle!', examplePronunciation: 'Bu bir elma' },
      ],
      '6-8': [
        { expectedText: 'Bugün okula gittim', displayText: 'Bugün okula gittim', hint: 'Cümleyi söyle!', examplePronunciation: 'Bugün okula gittim' },
        { expectedText: 'Panda yemek yedi', displayText: 'Panda yemek yedi', hint: 'Cümleyi söyle!', examplePronunciation: 'Panda yemek yedi' },
      ],
      '9-12': [
        { expectedText: 'Kristaller parlıyor', displayText: 'Kristaller parlıyor', hint: 'Cümleyi söyle!', examplePronunciation: 'Kristaller parlıyor' },
        { expectedText: 'Maskotum benimle maceraya çıktı', displayText: 'Maskotum benimle maceraya çıktı', hint: 'Cümleyi söyle!', examplePronunciation: 'Maskotum benimle maceraya çıktı' },
      ],
    },
  },
  {
    id: 'story-keeper',
    title: 'Hikaye Koruyucusu',
    description: 'Eksik kelimeleri söyle, hikayeyi tamamla!',
    emoji: '📖',
    worldId: 'magic-library',
    color: '#8B5CF6',
    route: '/(child)/games/story-keeper',
    therapyFocus: 'Akıcılık · hikaye anlatımı',
    therapyTags: ['fluency'],
    unlockLevel: 5,
    prompts: {
      '3-5': [
        { expectedText: 'Panda', displayText: '___ ormanda yaşıyordu.', hint: 'Eksik kelime: Panda', examplePronunciation: 'Panda' },
        { expectedText: 'Güneş', displayText: '___ parlıyordu.', hint: 'Eksik kelime: Güneş', examplePronunciation: 'Güneş' },
      ],
      '6-8': [
        { expectedText: 'Kristal', displayText: 'Kayıp ___ bulundu.', hint: 'Eksik kelime: Kristal', examplePronunciation: 'Kristal' },
        { expectedText: 'Macera', displayText: 'Büyük ___ başladı.', hint: 'Eksik kelime: Macera', examplePronunciation: 'Macera' },
      ],
      '9-12': [
        { expectedText: 'Koruyucu', displayText: 'Bulmaca ___ kapıyı koruyordu.', hint: 'Eksik kelime: Koruyucu', examplePronunciation: 'Koruyucu' },
        { expectedText: 'Kelime', displayText: 'Çalınan ___ geri geldi.', hint: 'Eksik kelime: Kelime', examplePronunciation: 'Kelime' },
      ],
    },
  },
  {
    id: 'rhythm-run',
    title: 'Ritim Koşusu',
    description: 'Ritme uygun konuş, karakter koşsun!',
    emoji: '🏃',
    worldId: 'bubble-ocean',
    color: '#7C3AED',
    route: '/(child)/games/rhythm-run',
    therapyFocus: 'Akıcılık · tempo',
    therapyTags: ['stuttering'],
    unlockLevel: 3,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('K', 'Koş'), BASE_PROMPTS.letters('A', 'At'), BASE_PROMPTS.letters('E', 'Ev')],
      '6-8': [BASE_PROMPTS.letters('R', 'Ritim'), BASE_PROMPTS.letters('K', 'Koşu'), BASE_PROMPTS.letters('H', 'Hız')],
      '9-12': [BASE_PROMPTS.letters('A', 'Akıcı'), BASE_PROMPTS.letters('T', 'Tempo'), BASE_PROMPTS.letters('S', 'Ses')],
    },
  },
  {
    id: 'paint-words',
    title: 'Kelimeyle Boya',
    description: 'Doğru telaffuz boyamayı açar!',
    emoji: '🎨',
    worldId: 'reward-island',
    color: '#F97316',
    route: '/(child)/games/paint-words',
    therapyFocus: 'Motivasyon · telaffuz',
    therapyTags: ['articulation', 'phonological', 'stuttering'],
    unlockLevel: 1,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('K', 'Kırmızı'), BASE_PROMPTS.letters('M', 'Mavi'), BASE_PROMPTS.letters('S', 'Sarı')],
      '6-8': [BASE_PROMPTS.letters('Y', 'Yeşil'), BASE_PROMPTS.letters('M', 'Mor'), BASE_PROMPTS.letters('T', 'Turuncu')],
      '9-12': [BASE_PROMPTS.letters('P', 'Pembe'), BASE_PROMPTS.letters('G', 'Gri'), BASE_PROMPTS.letters('B', 'Beyaz')],
    },
  },
  {
    id: 'hidden-chest',
    title: 'Gizli Sandık',
    description: 'Ses görevleriyle hazine bul!',
    emoji: '📦',
    worldId: 'reward-island',
    color: '#EAB308',
    route: '/(child)/games/hidden-chest',
    therapyFocus: 'Keşif · karışık',
    therapyTags: ['articulation', 'phonological'],
    unlockLevel: 2,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('A', 'Altın'), BASE_PROMPTS.letters('I', 'Işık')],
      '6-8': [BASE_PROMPTS.letters('H', 'Hazine'), BASE_PROMPTS.letters('S', 'Sır')],
      '9-12': [BASE_PROMPTS.letters('K', 'Kristal'), BASE_PROMPTS.letters('M', 'Macera')],
    },
  },
  {
    id: 'puzzle-boss',
    title: 'Bulmaca Koruyucusu',
    description: 'Kapıyı açmak için kelime söyle!',
    emoji: '👹',
    worldId: 'dream-mountain',
    color: '#DC2626',
    route: '/(child)/games/puzzle-boss',
    therapyFocus: 'Son düşman ilerlemesi',
    therapyTags: ['articulation', 'fluency'],
    unlockLevel: 7,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('A', 'Aç'), BASE_PROMPTS.letters('G', 'Geç')],
      '6-8': [BASE_PROMPTS.letters('K', 'Kapı'), BASE_PROMPTS.letters('A', 'Anahtar')],
      '9-12': [
        { expectedText: 'Koruyucu', displayText: 'KORUYUCU', hint: 'Son düşman kelimesini söyle!', examplePronunciation: 'Koruyucu' },
        { expectedText: 'Kristal', displayText: 'KRISTAL', hint: 'Son kelimeyi söyle!', examplePronunciation: 'Kristal' },
      ],
    },
  },
  {
    id: 'lost-letter',
    title: 'Kayıp Harf Kurtarma',
    description: 'Kayıp harfleri sesle kurtar!',
    emoji: '🔤',
    worldId: 'whisper-forest',
    color: '#059669',
    route: '/(child)/games/lost-letter',
    therapyFocus: 'Fonem üretimi',
    therapyTags: ['articulation'],
    unlockLevel: 1,
    prompts: {
      '3-5': [BASE_PROMPTS.letters('R', 'R'), BASE_PROMPTS.letters('S', 'S'), BASE_PROMPTS.letters('L', 'L')],
      '6-8': [BASE_PROMPTS.letters('R', 'Rr'), BASE_PROMPTS.letters('Ş', 'Şş'), BASE_PROMPTS.letters('K', 'Kk')],
      '9-12': [BASE_PROMPTS.letters('R', 'Rrr'), BASE_PROMPTS.letters('Ç', 'Çç'), BASE_PROMPTS.letters('G', 'Gg')],
    },
  },
];

export function getGame(id: GameId): KidsGameDefinition {
  return KIDS_GAMES.find((g) => g.id === id) ?? KIDS_GAMES[0];
}

export function getGamesForWorld(worldId: WorldId): KidsGameDefinition[] {
  return KIDS_GAMES.filter((g) => g.worldId === worldId);
}
