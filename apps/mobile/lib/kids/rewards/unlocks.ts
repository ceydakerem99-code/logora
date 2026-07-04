import type { ShopItem, SponsorRewardItem, DailyQuestTemplate } from './types';

export const TOY_SHOP: ShopItem[] = [
  { id: 'toy-rocket', name: 'Mini Roket', emoji: '🚀', cost: 60, category: 'toy', unlockLevel: 1 },
  { id: 'toy-panda', name: 'Panda Peluş', emoji: '🐼', cost: 80, category: 'toy', unlockLevel: 2 },
  { id: 'toy-crystal', name: 'Kristal Koleksiyon', emoji: '💎', cost: 120, category: 'toy', unlockLevel: 4 },
  { id: 'toy-sticker', name: 'Sticker Paketi', emoji: '⭐', cost: 40, category: 'toy', unlockLevel: 1 },
];

export const COLORING_SHOP: ShopItem[] = [
  { id: 'page-1', name: 'Panda Ormanı', emoji: '🐼', cost: 0, category: 'coloring' },
  { id: 'page-2', name: 'Roket Uzayı', emoji: '🚀', cost: 50, category: 'coloring', unlockLevel: 2 },
  { id: 'page-3', name: 'Kristal Mağarası', emoji: '💎', cost: 80, category: 'coloring', unlockLevel: 3 },
  { id: 'page-4', name: 'Baloncuk Denizi', emoji: '🫧', cost: 100, category: 'coloring', unlockLevel: 4 },
  { id: 'page-5', name: 'Şeker Diyarı', emoji: '🍬', cost: 130, category: 'coloring', unlockLevel: 5 },
  { id: 'page-bonus', name: 'Gizem Boyama', emoji: '🎁', cost: 0, category: 'coloring', description: 'Gizli görevle açılır' },
];

export const ACCESSORY_SHOP: ShopItem[] = [
  { id: 'acc-star-hat', name: 'Yıldız Şapka', emoji: '⭐', cost: 70, category: 'accessory', unlockLevel: 2 },
  { id: 'acc-backpack', name: 'Macera Çantası', emoji: '🎒', cost: 55, category: 'accessory', unlockLevel: 2 },
  { id: 'acc-cape', name: 'Kahraman Pelerini', emoji: '🦸', cost: 150, category: 'accessory', unlockLevel: 5 },
  { id: 'acc-crown', name: 'Taç', emoji: '👑', cost: 300, category: 'accessory', unlockLevel: 10 },
];

export const SPONSOR_REWARDS: SponsorRewardItem[] = [
  { id: 'sp-sticker', name: 'Sürpriz Sticker Paketi', emoji: '⭐', sponsor: 'Logora Partner', coinCost: 0, stock: 50, description: 'Fiziksel sticker paketi — ebeveyn onayı gerekir' },
  { id: 'sp-coloring', name: 'Boyama Kitabı', emoji: '🎨', sponsor: 'Terapist Önerisi', coinCost: 200, stock: 20, description: 'Gerçek boyama kitabı ödülü' },
  { id: 'sp-toy', name: 'Mini Peluş Maskot', emoji: '🐼', sponsor: 'Logora Partner', coinCost: 500, stock: 10, description: 'Seçtiğin maskotun peluş versiyonu' },
  { id: 'sp-badge', name: 'Özel Rozet', emoji: '🏅', sponsor: 'Başarı Ödülü', coinCost: 150, stock: 100, description: 'Sponsor rozet koleksiyonu' },
];

export const DAILY_QUEST_POOL: DailyQuestTemplate[] = [
  { id: 'dq-games-2', type: 'mini_games', title: '3 oyun tamamla', description: 'Herhangi 3 mini oyunu bitir', target: 3, coinReward: 30, xpReward: 35, emoji: '🎮' },
  { id: 'dq-chest-1', type: 'hidden_chest', title: 'Bir sandık aç', description: 'Herhangi bir dünyada gizli sandık bul', target: 1, coinReward: 25, xpReward: 25, emoji: '📦' },
  { id: 'dq-speech-1', type: 'speech_task', title: '1 ses görevi yap', description: 'Bir ses egzersizini tamamla', target: 1, coinReward: 15, xpReward: 20, emoji: '🗣️' },
  { id: 'dq-coins-50', type: 'earn_coins', title: '100 jeton kazan', description: 'Oynayarak jeton topla', target: 100, coinReward: 20, xpReward: 20, emoji: '💰' },
  { id: 'dq-perfect-1', type: 'perfect_score', title: 'Mükemmel seans yap', description: 'Bir oyunda 3 yıldız kazan', target: 1, coinReward: 30, xpReward: 35, emoji: '⭐' },
];

/** Pick 3 daily quests deterministically from child id + date */
export function generateDailyQuests(childId: string, date: string): DailyQuestTemplate[] {
  const seed = childId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + date.split('-').reduce((a, n) => a + parseInt(n, 10), 0);
  const shuffled = [...DAILY_QUEST_POOL].sort((a, b) => {
    const ha = (seed + a.id.charCodeAt(0)) % 100;
    const hb = (seed + b.id.charCodeAt(0)) % 100;
    return ha - hb;
  });
  return shuffled.slice(0, 3);
}

export function getShopItem(id: string): ShopItem | undefined {
  return [...TOY_SHOP, ...COLORING_SHOP, ...ACCESSORY_SHOP].find((i) => i.id === id);
}
