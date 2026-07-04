/** 16 mini oyun — referans mockup birebir isimler */
export type ReferenceGameId =
  | 'balloon-pop'
  | 'word-catch'
  | 'treasure-journey'
  | 'correct-pronunciation'
  | 'memory-cards'
  | 'repeat-voice'
  | 'word-order'
  | 'picture-word'
  | 'sentence-complete'
  | 'speak-fast'
  | 'rhythm-catch'
  | 'emotions'
  | 'story-complete'
  | 'sound-hunter'
  | 'missing-letter'
  | 'speech-path';

export interface ReferenceGameCard {
  id: ReferenceGameId;
  title: string;
  instruction: string;
  emoji: string;
  color: string;
  /** Mevcut oyun motoru route */
  engineRoute: string;
  engineGameId: string;
}

export const REFERENCE_GAMES: ReferenceGameCard[] = [
  { id: 'balloon-pop', title: 'Balon Patlatma', instruction: 'Doğru kelimeyi seç ve balonu patlat!', emoji: '🎈', color: '#7B61FF', engineRoute: '/(child)/games/bubble-catch', engineGameId: 'bubble-catch' },
  { id: 'word-catch', title: 'Kelime Yakala', instruction: 'Doğru kelimeyi yakala!', emoji: '🫧', color: '#0EA5E9', engineRoute: '/(child)/games/crystal-match', engineGameId: 'crystal-match' },
  { id: 'treasure-journey', title: 'Hazine Yolculuğu', instruction: 'Doğru sesleri söyle, hazineye ulaş!', emoji: '🏝️', color: '#F59E0B', engineRoute: '/(child)/games/hidden-chest', engineGameId: 'hidden-chest' },
  { id: 'correct-pronunciation', title: 'Doğru Telaffuz', instruction: 'Kelimeyi doğru söyle!', emoji: '🐟', color: '#8B5CF6', engineRoute: '/(child)/games/paint-words', engineGameId: 'paint-words' },
  { id: 'memory-cards', title: 'Hafıza Kartları', instruction: 'Eşleşen kartları bul!', emoji: '🃏', color: '#10B981', engineRoute: '/(child)/games/crystal-match', engineGameId: 'crystal-match' },
  { id: 'repeat-voice', title: 'Sesini Tekrar Et', instruction: 'Sesi dinle ve tekrar et!', emoji: '🦁', color: '#6366F1', engineRoute: '/(child)/games/rocket-voice', engineGameId: 'rocket-voice' },
  { id: 'word-order', title: 'Doğru Sırala', instruction: 'Kelimeleri doğru sıraya koy!', emoji: '📝', color: '#EC4899', engineRoute: '/(child)/games/word-bridge', engineGameId: 'word-bridge' },
  { id: 'picture-word', title: 'Resme Göre Kelime', instruction: 'Resme uygun kelimeyi seç!', emoji: '🐱', color: '#14B8A6', engineRoute: '/(child)/games/paint-words', engineGameId: 'paint-words' },
  { id: 'sentence-complete', title: 'Cümle Tamamlama', instruction: 'Cümleyi doğru kelimeyle tamamla!', emoji: '✏️', color: '#F97316', engineRoute: '/(child)/games/story-keeper', engineGameId: 'story-keeper' },
  { id: 'speak-fast', title: 'Hızlı Konuş', instruction: 'Süre dolmadan kelimeleri söyle!', emoji: '🏃', color: '#EF4444', engineRoute: '/(child)/games/rhythm-run', engineGameId: 'rhythm-run' },
  { id: 'rhythm-catch', title: 'Ritim Yakala', instruction: 'Ritme uygun konuş ve ilerle!', emoji: '🎵', color: '#7C3AED', engineRoute: '/(child)/games/rhythm-run', engineGameId: 'rhythm-run' },
  { id: 'emotions', title: 'Duygularını Anlat', instruction: 'Yüzün duygusunu seç!', emoji: '😊', color: '#FBBF24', engineRoute: '/(child)/games/story-keeper', engineGameId: 'story-keeper' },
  { id: 'story-complete', title: 'Hikaye Tamamla', instruction: 'Hikayeyi tamamlayan seçeneği seç!', emoji: '📖', color: '#A855F7', engineRoute: '/(child)/games/story-keeper', engineGameId: 'story-keeper' },
  { id: 'sound-hunter', title: 'Ses Avcısı', instruction: 'S sesi içerenleri bul!', emoji: '🐚', color: '#06B6D4', engineRoute: '/(child)/games/lost-letter', engineGameId: 'lost-letter' },
  { id: 'missing-letter', title: 'Ne Eksik?', instruction: 'Eksik harfi seç!', emoji: '🔤', color: '#84CC16', engineRoute: '/(child)/games/lost-letter', engineGameId: 'lost-letter' },
  { id: 'speech-path', title: 'Konuşma Yolu', instruction: 'Her adımda kelimeyi doğru söyle!', emoji: '🎯', color: '#DC2626', engineRoute: '/(child)/games/puzzle-boss', engineGameId: 'puzzle-boss' },
];

export function getReferenceGame(id: ReferenceGameId): ReferenceGameCard {
  return REFERENCE_GAMES.find((g) => g.id === id) ?? REFERENCE_GAMES[0];
}
