import type { BadgeDefinition } from './types';

export const BADGE_CATALOG: BadgeDefinition[] = [
  // Speech
  { id: 'perfect-sound', name: 'Mükemmel Ses', icon: '🎯', category: 'speech', description: '3 mükemmel oturum tamamla', coinReward: 30, requirementType: 'perfect_sessions', requirementValue: 3 },
  { id: 'crystal-master', name: 'Kristal Ustası', icon: '💎', category: 'speech', description: '5 kristal kurtar', coinReward: 40, requirementType: 'crystals_recovered', requirementValue: 5 },
  { id: 'fast-speaker', name: 'Hızlı Konuşmacı', icon: '⚡', category: 'speech', description: '10 mini oyun tamamla', coinReward: 25, requirementType: 'games_completed', requirementValue: 10 },
  { id: 'first-crystal', name: 'İlk Kristal', icon: '✨', category: 'story', description: 'İlk kristali kurtar', coinReward: 15, requirementType: 'crystals_recovered', requirementValue: 1 },
  // Consistency
  { id: 'streak-3', name: '3 Gün Serisi', icon: '🔥', category: 'consistency', description: '3 gün üst üste gir', coinReward: 20, requirementType: 'streak_days', requirementValue: 3 },
  { id: 'streak-7', name: '7 Gün Serisi', icon: '🌟', category: 'consistency', description: '7 gün üst üste gir', coinReward: 35, requirementType: 'streak_days', requirementValue: 7 },
  { id: 'streak-30', name: '30 Gün Serisi', icon: '🏆', category: 'consistency', description: '30 gün üst üste gir', coinReward: 100, requirementType: 'streak_days', requirementValue: 30 },
  { id: 'daily-hero', name: 'Günlük Kahraman', icon: '📅', category: 'consistency', description: '5 günlük görev tamamla', coinReward: 30, requirementType: 'daily_quests_completed', requirementValue: 5 },
  // Exploration
  { id: 'chest-finder', name: 'Sandık Avcısı', icon: '📦', category: 'exploration', description: '3 gizli sandık bul', coinReward: 25, requirementType: 'chests_found', requirementValue: 3 },
  { id: 'secret-path', name: 'Gizli Yol', icon: '🗺️', category: 'exploration', description: 'Tüm sandıkları bul', coinReward: 75, requirementType: 'chests_found', requirementValue: 8 },
  // Story
  { id: 'crystal-saver', name: 'Kristal Koruyucu', icon: '🛡️', category: 'story', description: '3 dünya tamamla', coinReward: 50, requirementType: 'worlds_completed', requirementValue: 3 },
  { id: 'word-hero', name: 'Kelime Kahramanı', icon: '📖', category: 'story', description: 'Hikaye koruyucusunu bitir', coinReward: 40, requirementType: 'game_completed', requirementValue: 1 },
  { id: 'boss-winner', name: 'Boss Yenen', icon: '👹', category: 'story', description: 'Bulmaca Koruyucusu\'nu yen', coinReward: 60, requirementType: 'boss_wins', requirementValue: 1 },
  { id: 'story-saver', name: 'Hikaye Koruyucusu', icon: '📚', category: 'story', description: 'Ana hikayede 3 bölüm ilerle', coinReward: 45, requirementType: 'story_chapters', requirementValue: 3 },
  { id: 'story-master', name: 'Seslerin Koruyucusu', icon: '👑', category: 'story', description: 'Ana hikayeyi tamamla', coinReward: 100, requirementType: 'story_complete', requirementValue: 1 },
];

export function getBadgesByCategory(category: BadgeDefinition['category']) {
  return BADGE_CATALOG.filter((b) => b.category === category);
}

export function getBadgeById(id: string) {
  return BADGE_CATALOG.find((b) => b.id === id);
}
