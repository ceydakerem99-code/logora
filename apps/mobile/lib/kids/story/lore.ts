import type { HiddenLore } from './types';

export const HIDDEN_LORE: HiddenLore[] = [
  {
    id: 'lore-crystal-origin',
    worldId: 'whisper-forest',
    title: 'Kristallerin Doğuşu',
    emoji: '📜',
    content: 'Efsaneye göre ilk Ses Kristali bir fısıltıdan doğdu. Bulmaca Koruyucular onları korumak için görevlendirildi.',
    unlockHint: 'Orman sandığını bul',
  },
  {
    id: 'lore-guardian-oath',
    worldId: 'space-echo',
    title: 'Koruyucu Yemini',
    emoji: '⭐',
    content: 'Koruyucular kötü değildir. Yeminleri: "Sadece hazır olan sesleri kristallere kavuştururuz."',
    unlockHint: 'Uzay sandığını keşfet',
  },
  {
    id: 'lore-rhythm-song',
    worldId: 'bubble-ocean',
    title: 'Kayıp Ritim Şarkısı',
    emoji: '🎵',
    content: 'Baloncuk Okyanusu\'nda eskiden her dalga bir kelime taşırdı. Akış Kristali bu şarkıyı hatırlatır.',
    unlockHint: 'Ritim kulesini ziyaret et',
  },
  {
    id: 'lore-word-bridge',
    worldId: 'candy-kingdom',
    title: 'Kelime Köprüsü Efsanesi',
    emoji: '🌉',
    content: 'Şeker Krallığı\'ndaki köprüler kelimelerle inşa edilirdi. Her cümle bir taş.',
    unlockHint: 'Şeker sandığını aç',
  },
  {
    id: 'lore-living-books',
    worldId: 'magic-library',
    title: 'Yaşayan Kitaplar',
    emoji: '📖',
    content: 'Kütüphanedeki kitaplar konuşurdu. Kelimeler kaybolunca kitaplar uykuya daldı.',
    unlockHint: 'Uçan kitabı bul',
  },
  {
    id: 'lore-master-crystal',
    worldId: 'dream-mountain',
    title: 'Ana Kristalin Sırrı',
    emoji: '👑',
    content: 'Ana Kristal tüm seslerin kaynağıdır. Sadece gerçek bir Koruyucu onu uyandırabilir.',
    unlockHint: 'Rüya Dağı\'nı tamamla',
  },
  {
    id: 'lore-stolen-words',
    worldId: 'whisper-forest',
    title: 'Çalınan Kelimeler',
    emoji: '🔤',
    content: 'Çalınan kelimeler dünyanın dört bir yanına dağıldı. Her dünya bir parçayı saklıyor.',
    unlockHint: 'İlk yan görevi tamamla',
  },
  {
    id: 'lore-secret-map',
    worldId: 'reward-island',
    title: 'Gizli Harita',
    emoji: '🗺️',
    content: 'Ödül Adası\'nda gizli bir harita var — tüm kristallerin yerini gösterir.',
    unlockHint: 'Ödül Adası\'nı ziyaret et',
  },
];

export function getLoreForWorld(worldId: string): HiddenLore[] {
  return HIDDEN_LORE.filter((l) => l.worldId === worldId);
}

export function getLoreById(id: string): HiddenLore | undefined {
  return HIDDEN_LORE.find((l) => l.id === id);
}
