export type AgeGroup = '3-5' | '6-8' | '9-12';

export function getAgeGroup(age: number): AgeGroup {
  if (age <= 5) return '3-5';
  if (age <= 8) return '6-8';
  return '9-12';
}

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  '3-5': '3–5 yaş',
  '6-8': '6–8 yaş',
  '9-12': '9–12 yaş',
};

/** Balanced speech sensitivity — younger = more forgiving */
export function getPassScore(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5':
      return 55;
    case '6-8':
      return 65;
    case '9-12':
      return 75;
  }
}

/** Age-tuned retry limits — younger = fewer retries, older = more practice attempts */
export function getMaxRetries(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5':
      return 3;
    case '6-8':
      return 4;
    case '9-12':
      return 5;
  }
}

/** Target session length in seconds by age */
export function getMaxSessionSeconds(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5':
      return 120;
    case '6-8':
      return 240;
    case '9-12':
      return 360;
  }
}

export function scalePromptCount(base: number, ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5':
      return Math.max(3, base - 2);
    case '6-8':
      return base;
    case '9-12':
      return base + 2;
  }
}
