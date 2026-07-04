import type { MascotState } from '../../../lib/kids/mascot';

export interface QuestResetCountdown {
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
}

export function getTimeUntilQuestReset(now = new Date()): QuestResetCountdown {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    hours,
    minutes,
    seconds,
    label: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}

export function getMascotQuestReaction(
  completedCount: number,
  totalCount: number,
  hasClaimable: boolean,
): { state: MascotState; message: string } {
  if (totalCount === 0) {
    return { state: 'thinking', message: 'Bugün görev yok — biraz sonra tekrar bak!' };
  }
  if (completedCount >= totalCount) {
    return {
      state: 'celebrate',
      message: hasClaimable
        ? 'Başardın! Ödüllerini almak için herhangi bir görevde "Ödülü Al"a dokun!'
        : 'Tüm görevler tamam! Bugün durdurulamazsın!',
    };
  }
  if (completedCount > 0) {
    return {
      state: 'happy',
      message: `${totalCount} görevden ${completedCount} tanesi bitti — devam et, harika gidiyorsun!`,
    };
  }
  return {
    state: 'guiding',
    message: 'Üç görev, üç macera — birini seç ve başlayalım!',
  };
}

export function formatQuestProgress(current: number, target: number): string {
  return `${Math.min(current, target)} / ${target}`;
}

export function questProgressRatio(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, current / target);
}
