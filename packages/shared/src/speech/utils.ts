import type { LanguagePack } from './languages/types';

export interface ConfusableMap {
  get(phoneme: string): ReadonlySet<string> | undefined;
}

export function buildConfusableMap(pairs: Record<string, string[]>): ConfusableMap {
  const map = new Map<string, ReadonlySet<string>>();
  for (const [key, values] of Object.entries(pairs)) {
    map.set(key, new Set(values));
  }
  return { get: (p) => map.get(p) };
}

export function normalizeText(text: string, pack: LanguagePack): string {
  let s = text.toLowerCase().trim();
  for (const [from, to] of Object.entries(pack.charMap)) {
    s = s.replace(new RegExp(from, 'g'), to);
  }
  return s.replace(pack.allowedCharsRegex, '');
}

export function tokenizeWords(text: string, pack: LanguagePack): string[] {
  return normalizeText(text, pack).split(/\s+/).filter(Boolean);
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function gaussianScore(value: number, center: number, sigma: number): number {
  const z = (value - center) / sigma;
  return 100 * Math.exp(-0.5 * z * z);
}
