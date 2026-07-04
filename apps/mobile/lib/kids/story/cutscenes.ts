import type { StoryCutscene } from './types';
import type { WorldId } from '../worlds';

export const STORY_CUTSCENES: Record<string, StoryCutscene> = {
  'ch1-intro': {
    id: 'ch1-intro', type: 'intro', worldId: 'whisper-forest', title: 'Fısıltı Ormanı',
    slides: [
      { emoji: '🌲', text: 'Fısıltı Ormanı\'na hoş geldin. Bir zamanlar burası seslerle doluydu...', mascotLine: 'Kayıp kristali bulmalıyız!' },
      { emoji: '🔇', text: 'Ama şimdi harfler saklanıyor ve ağaçlar sessiz.', mascotLine: 'O kelime bozuk sesliyor... dinle.' },
      { emoji: '💚', text: 'Hedef: Harfler Kristali\'ni kurtarmak!', mascotLine: 'Sen yapabilirsin — birlikte!' },
    ],
  },
  'ch1-recovery': {
    id: 'ch1-recovery', type: 'crystal_recovery', worldId: 'whisper-forest', title: 'Kristal Kurtarıldı!',
    slides: [
      { emoji: '💚✨', text: 'Harfler Kristali parladı! Orman yeniden fısıldamaya başladı.', mascotLine: 'Harika iş! Güçleniyorsun!' },
      { emoji: '🦋', text: 'Minik yaratıklar tekrar konuşuyor.', mascotLine: 'Bir sonraki dünyaya hazır mısın?' },
    ],
  },
  'ch1-boss-intro': {
    id: 'ch1-boss-intro', type: 'boss_intro', worldId: 'whisper-forest', title: 'Orman Koruyucu',
    slides: [
      { emoji: '🌳', text: 'Orman Bulmaca Koruyucusu ortaya çıktı. Kötü değil — sadece seni test ediyor.', mascotLine: 'Korkma! Bizi dinleyecek.' },
      { emoji: '🎯', text: 'Seslerini duymak istiyor. Hazır ol!', mascotLine: 'Birlikte yapacağız!' },
    ],
  },
  'ch1-boss-victory': {
    id: 'ch1-boss-victory', type: 'boss_victory', worldId: 'whisper-forest', title: 'Koruyucu Onayladı!',
    slides: [{ emoji: '🌳✨', text: 'Koruyucu gülümsedi. Harfler Kristali senin!', mascotLine: 'Muhteşem! Devam!' }],
  },
  'ch2-intro': {
    id: 'ch2-intro', type: 'intro', worldId: 'space-echo', title: 'Uzay Yankısı',
    slides: [
      { emoji: '🚀', text: 'Uzay Yankısı\'na ulaştın. Uzun sesler burada güç kazanır.', mascotLine: 'Roket sesini duydun mu?' },
      { emoji: '💨', text: 'Ama nefes yankıları soluyor...', mascotLine: 'Sesi uzat, roket fırlasın!' },
      { emoji: '💜', text: 'Hedef: Nefes Kristali!', mascotLine: 'Hadi gidelim!' },
    ],
  },
  'ch2-recovery': {
    id: 'ch2-recovery', type: 'crystal_recovery', worldId: 'space-echo', title: 'Nefes Kristali!',
    slides: [{ emoji: '💜🌌', text: 'Galaksi yeniden yankılanıyor!', mascotLine: 'Süpersin!' }],
  },
  'ch2-boss-intro': {
    id: 'ch2-boss-intro', type: 'boss_intro', worldId: 'space-echo', title: 'Yankı Kapısı',
    slides: [{ emoji: '🌌', text: 'Yankı Kapı Koruyucu kapıyı koruyor. Uzun seslerle aç!', mascotLine: 'Nefes al... ve söyle!' }],
  },
  'ch2-boss-victory': {
    id: 'ch2-boss-victory', type: 'boss_victory', worldId: 'space-echo', title: 'Kapı Açıldı!',
    slides: [{ emoji: '🚀✨', text: 'Kapı açıldı! Nefes Kristali seninle.', mascotLine: 'Yaşasın!' }],
  },
  'ch3-intro': {
    id: 'ch3-intro', type: 'intro', worldId: 'bubble-ocean', title: 'Baloncuk Okyanusu',
    slides: [
      { emoji: '🫧', text: 'Baloncuk Okyanusu\'nda ritim kuleleri parlıyor — ama bozuk.', mascotLine: 'Ritme uyarak konuş!' },
      { emoji: '💙', text: 'Hedef: Akış Kristali\'ni kurtarmak.', mascotLine: 'Dalgalara karşı birlikte!' },
    ],
  },
  'ch3-recovery': {
    id: 'ch3-recovery', type: 'crystal_recovery', worldId: 'bubble-ocean', title: 'Akış Kristali!',
    slides: [{ emoji: '💙🌊', text: 'Okyanus dalgaları konuşmayla dans ediyor!', mascotLine: 'Harika ritim!' }],
  },
  'ch3-boss-intro': {
    id: 'ch3-boss-intro', type: 'boss_intro', worldId: 'bubble-ocean', title: 'Dalga Koruyucu',
    slides: [{ emoji: '🌊', text: 'Dalga Bulmaca Koruyucusu ritmini test edecek.', mascotLine: 'Tempo tut!' }],
  },
  'ch3-boss-victory': {
    id: 'ch3-boss-victory', type: 'boss_victory', worldId: 'bubble-ocean', title: 'Dalga Yenildi!',
    slides: [{ emoji: '🫧✨', text: 'Akış Kristali geri döndü!', mascotLine: 'Müthiş!' }],
  },
  'ch4-intro': {
    id: 'ch4-intro', type: 'intro', worldId: 'candy-kingdom', title: 'Şeker Krallığı',
    slides: [
      { emoji: '🍬', text: 'Şeker Krallığı\'nda kelimeler karışıyor.', mascotLine: 'Kelimeleri birleştirelim!' },
      { emoji: '💖', text: 'Hedef: Kelimeler Kristali.', mascotLine: 'Köprüyü birlikte kuracağız!' },
    ],
  },
  'ch4-recovery': {
    id: 'ch4-recovery', type: 'crystal_recovery', worldId: 'candy-kingdom', title: 'Kelimeler Kristali!',
    slides: [{ emoji: '💖🍭', text: 'Krallık yeniden gülümsüyor!', mascotLine: 'Tatlı zafer!' }],
  },
  'ch4-boss-intro': {
    id: 'ch4-boss-intro', type: 'boss_intro', worldId: 'candy-kingdom', title: 'Şeker Kilit',
    slides: [{ emoji: '🍬🔒', text: 'Şeker Kilit Koruyucu cümleleri bekliyor.', mascotLine: 'Doğru kelimeleri söyle!' }],
  },
  'ch4-boss-victory': {
    id: 'ch4-boss-victory', type: 'boss_victory', worldId: 'candy-kingdom', title: 'Kilit Açıldı!',
    slides: [{ emoji: '🌉✨', text: 'Kelimeler Kristali parladı!', mascotLine: 'Harika cümle!' }],
  },
  'ch5-intro': {
    id: 'ch5-intro', type: 'intro', worldId: 'magic-library', title: 'Sihirli Kütüphane',
    slides: [
      { emoji: '📚', text: 'Uçan kitaplar eksik kelimeleri arıyor.', mascotLine: 'Hikayeyi tamamlayalım!' },
      { emoji: '📘', text: 'Hedef: Hikayeler Kristali.', mascotLine: 'Her kelime önemli!' },
    ],
  },
  'ch5-recovery': {
    id: 'ch5-recovery', type: 'crystal_recovery', worldId: 'magic-library', title: 'Hikayeler Kristali!',
    slides: [{ emoji: '📘✨', text: 'Kütüphane yeniden nefes alıyor!', mascotLine: 'Hikaye canlandı!' }],
  },
  'ch5-boss-intro': {
    id: 'ch5-boss-intro', type: 'boss_intro', worldId: 'magic-library', title: 'Kitap Koruyucu',
    slides: [{ emoji: '📖', text: 'Kitap Bulmaca Koruyucusu son sayfayı bekliyor.', mascotLine: 'Eksik kelimeyi bul!' }],
  },
  'ch5-boss-victory': {
    id: 'ch5-boss-victory', type: 'boss_victory', worldId: 'magic-library', title: 'Hikaye Tamam!',
    slides: [{ emoji: '📚🎉', text: 'Hikayeler Kristali seninle!', mascotLine: 'Muhteşem anlatım!' }],
  },
  'ch6-intro': {
    id: 'ch6-intro', type: 'intro', worldId: 'dream-mountain', title: 'Rüya Dağı',
    slides: [
      { emoji: '⛰️', text: 'Rüya Dağı\'na ulaştın. Son kelimeler burada saklı.', mascotLine: 'Son macera başlıyor!' },
      { emoji: '👑', text: 'Ana Kristal uykuda. Antik Koruyucu son sınavı verecek.', mascotLine: 'Birlikte yapacağız — korkma!' },
    ],
  },
  'ch6-recovery': {
    id: 'ch6-recovery', type: 'crystal_recovery', worldId: 'dream-mountain', title: 'Ana Kristal!',
    slides: [
      { emoji: '👑💎', text: 'Ana Kristal uyandı! Tüm sesler birleşti.', mascotLine: 'Sen Seslerin Koruyucusu oldun!' },
      { emoji: '🌍', text: 'Dünya yeniden konuşuyor!', mascotLine: 'Kelimeler geri geldi!' },
    ],
  },
  'ch6-boss-intro': {
    id: 'ch6-boss-intro', type: 'boss_intro', worldId: 'dream-mountain', title: 'Antik Koruyucu',
    slides: [
      { emoji: '⛰️👹', text: 'Antik Bulmaca Koruyucusu son kapıyı koruyor.', mascotLine: 'Bu son test — hazır mısın?' },
      { emoji: '⚔️', text: 'Kötü değil — seni Koruyucu yapmak istiyor.', mascotLine: 'Güven bana!' },
    ],
  },
  'ch6-boss-victory': {
    id: 'ch6-boss-victory', type: 'boss_victory', worldId: 'dream-mountain', title: 'Koruyucu Oldun!',
    slides: [{ emoji: '🏆', text: 'Antik Koruyucu seni onayladı. Macera tamamlandı!', mascotLine: 'Yaşasın Koruyucu!' }],
  },
  finale: {
    id: 'finale', type: 'finale', title: 'Seslerin Koruyucusu',
    slides: [
      { emoji: '💎💎💎', text: 'Tüm Ses Kristalleri bir araya geldi.', mascotLine: 'Sen bunu başardın!' },
      { emoji: '📖', text: 'Hikayeler geri geldi. Kelimeler dans ediyor.', mascotLine: 'Dünya konuşuyor!' },
      { emoji: '👑', text: 'Artık Sen: Seslerin Koruyucusu!', mascotLine: 'Gurur duyuyorum!' },
    ],
  },
};

const WORLD_CUTSCENE_PREFIX: Record<WorldId, string> = {
  'whisper-forest': 'ch1',
  'space-echo': 'ch2',
  'bubble-ocean': 'ch3',
  'candy-kingdom': 'ch4',
  'magic-library': 'ch5',
  'dream-mountain': 'ch6',
  'reward-island': 'ch0',
};

export function getCutscene(id: string): StoryCutscene | undefined {
  return STORY_CUTSCENES[id];
}

export function getWorldCutscene(
  worldId: WorldId,
  kind: 'intro' | 'recovery' | 'bossIntro' | 'bossVictory',
): StoryCutscene | undefined {
  const prefix = WORLD_CUTSCENE_PREFIX[worldId];
  if (!prefix || prefix === 'ch0') return undefined;
  const suffix = { intro: 'intro', recovery: 'recovery', bossIntro: 'boss-intro', bossVictory: 'boss-victory' }[kind];
  return STORY_CUTSCENES[`${prefix}-${suffix}`];
}
