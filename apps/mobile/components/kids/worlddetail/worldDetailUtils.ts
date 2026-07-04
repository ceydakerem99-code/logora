import type { KidsWorld } from '../../../lib/kids/worlds';
import { DIFFICULTY_LABELS } from '../../../lib/kids/worlds';
import type { KidsGameDefinition } from '../../../lib/kids/games';
import type { StoryChapter } from '../../../lib/kids/story/types';
import type { WorldProgressSnapshot } from '../../../lib/kids/worldProgression';

export { DIFFICULTY_LABELS };

export type BossStatus = 'locked' | 'ready' | 'defeated' | 'none';

export function getWorldDescription(world: Pick<KidsWorld, 'storyBeat' | 'purpose'>): string {
  return `${world.storyBeat} — ${world.purpose}.`;
}

export function getBossStatus(
  chapter: StoryChapter | undefined,
  progress: WorldProgressSnapshot,
  isComplete: boolean,
): BossStatus {
  if (!chapter?.boss) return 'none';
  if (isComplete) return 'defeated';
  if (progress.completionPercent >= 50) return 'ready';
  return 'locked';
}

export function getBossStatusLabel(status: BossStatus): string {
  switch (status) {
    case 'defeated': return 'Yenildi';
    case 'ready': return 'Meydan okumaya hazır';
    case 'locked': return '%50 ilerlemede açılır';
    default: return 'Boss yok';
  }
}

export function getMascotWorldMessage(
  locked: boolean,
  progressPercent: number,
  isComplete: boolean,
  worldTitle: string,
): string {
  if (locked) return 'Bu dünya hâlâ uyuyor. Açmak için seviye atla!';
  if (isComplete) return `${worldTitle} tamamlandı — bonus ödüller için tekrar oyna!`;
  if (progressPercent >= 50) return 'Koruyucu seni bekliyor! Hazır olunca portaldan geç.';
  if (progressPercent > 0) return 'Harika başlangıç! Oyunları keşfet ve gizli sandıkları bul.';
  return `${worldTitle}'a hoş geldin! Portaldan geçerken sana rehberlik edeceğim.`;
}

export function summarizeGames(games: KidsGameDefinition[]): string {
  if (games.length === 0) return 'Keşfet ve bul';
  return games.map((g) => g.title).join(' · ');
}
