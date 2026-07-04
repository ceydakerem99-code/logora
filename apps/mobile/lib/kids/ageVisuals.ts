import type { AgeGroup } from './ageConfig';

export interface AgeVisualConfig {
  decorationCount: number;
  particleCount: number;
  showDetailLabels: boolean;
  animationSpeed: number;
  mapNodeSize: number;
}

/** Age-based visual density for 2.5D worlds */
export function getAgeVisualConfig(ageGroup: AgeGroup): AgeVisualConfig {
  switch (ageGroup) {
    case '3-5':
      return {
        decorationCount: 3,
        particleCount: 4,
        showDetailLabels: false,
        animationSpeed: 0.85,
        mapNodeSize: 72,
      };
    case '6-8':
      return {
        decorationCount: 5,
        particleCount: 7,
        showDetailLabels: true,
        animationSpeed: 1,
        mapNodeSize: 64,
      };
    case '9-12':
      return {
        decorationCount: 8,
        particleCount: 10,
        showDetailLabels: true,
        animationSpeed: 1.1,
        mapNodeSize: 58,
      };
  }
}

export function sliceVisualElements<T>(elements: T[], ageGroup: AgeGroup): T[] {
  const { decorationCount } = getAgeVisualConfig(ageGroup);
  return elements.slice(0, decorationCount);
}
