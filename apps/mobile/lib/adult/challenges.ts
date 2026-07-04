import type { AdultChallenge, ChallengeType } from './types';

export function createChallenge(type: ChallengeType, customTitle?: string): AdultChallenge {
  const now = new Date();
  const targetDays = type === '7_day' ? 7 : type === '14_day' ? 14 : type === '30_day' ? 30 : 14;
  const end = new Date(now);
  end.setDate(now.getDate() + targetDays);

  const titles: Record<ChallengeType, string> = {
    '7_day': '7 Günlük Konuşma Meydan Okuması',
    '14_day': '14 Günlük Tutarlılık Meydan Okuması',
    '30_day': '30 Günlük İlerleme Meydan Okuması',
    custom: customTitle ?? 'Kişisel Hedef Meydan Okuması',
  };

  return {
    id: `challenge-${type}-${now.getTime()}`,
    type,
    title: titles[type],
    description:
      type === '7_day'
        ? '7 gün üst üste en az 1 seans tamamlayın'
        : type === '14_day'
          ? '14 gün boyunca düzenli pratik yapın'
          : type === '30_day'
            ? '30 gün boyunca düzenli pratik yapın'
            : 'Belirlediğiniz hedefe ulaşın',
    targetDays,
    progressDays: 0,
    startDate: now.toISOString(),
    endDate: end.toISOString(),
    active: true,
    completed: false,
  };
}

export function updateChallengeProgress(
  challenge: AdultChallenge,
  sessionDates: string[],
): AdultChallenge {
  if (!challenge.active || challenge.completed) return challenge;

  const start = new Date(challenge.startDate);
  const uniqueDays = new Set<string>();

  for (const d of sessionDates) {
    const date = new Date(d);
    if (date >= start && date <= new Date(challenge.endDate)) {
      uniqueDays.add(d.slice(0, 10));
    }
  }

  const progressDays = uniqueDays.size;
  const completed = progressDays >= challenge.targetDays;

  return { ...challenge, progressDays, completed, active: !completed };
}
