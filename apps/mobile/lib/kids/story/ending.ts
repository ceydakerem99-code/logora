import type { StoryFinale } from './types';

export const STORY_FINALE: StoryFinale = {
  title: 'Seslerin Koruyucusu',
  subtitle: 'Dünya Yeniden Konuşuyor',
  slides: [
    { emoji: '💎', text: 'Altı büyük kristal bir araya geldi. Sesler, kelimeler, ritim, akıcılık, hikayeler ve ifade geri döndü.', mascotLine: 'Sen bunu başardın!' },
    { emoji: '🌍', text: 'Ormanlar fısıldıyor, okyanuslar şarkı söylüyor, kitaplar konuşuyor.', mascotLine: 'Dünya canlandı!' },
    { emoji: '👑', text: 'Artık resmi unvanın: Seslerin Koruyucusu!', mascotLine: 'Gurur duyuyorum!' },
    { emoji: '🎉', text: 'Ama macera bitmedi — dünyaları tekrar ziyaret edebilir, gizli hazineleri bulabilirsin!', mascotLine: 'Birlikte devam!' },
  ],
  rewards: {
    badgeId: 'story-master',
    chestId: 'legendary-finale-chest',
    accessoryId: 'crown',
    coins: 200,
    xp: 150,
  },
};
