import type { LanguagePack } from './types';

export const TURKISH_LANGUAGE_PACK: LanguagePack = {
  code: 'tr',
  label: 'Türkçe',
  whisperLanguage: 'tr',
  vowels: ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'],
  consonants: [
    'b', 'c', 'ç', 'd', 'f', 'g', 'ğ', 'h', 'j', 'k',
    'l', 'm', 'n', 'p', 'r', 's', 'ş', 't', 'v', 'y', 'z',
  ],
  allPhonemes: [
    'a', 'b', 'c', 'ç', 'd', 'e', 'f', 'g', 'ğ', 'h', 'ı', 'i',
    'j', 'k', 'l', 'm', 'n', 'o', 'ö', 'p', 'r', 's', 'ş', 't',
    'u', 'ü', 'v', 'y', 'z',
  ],
  confusables: {
    c: ['ç', 'j'], ç: ['c', 'ş'], s: ['ş', 'z'], ş: ['s', 'ç'],
    o: ['ö', 'u'], ö: ['o', 'ü'], u: ['ü', 'o'], ü: ['u', 'ö'],
    'ı': ['i'], i: ['ı'], g: ['ğ', 'k'], ğ: ['g'], k: ['g'],
    b: ['p'], p: ['b'], d: ['t'], t: ['d'], r: ['l'], l: ['r'],
    v: ['f'], f: ['v'],
  },
  charMap: { 'â': 'a', 'î': 'i', 'û': 'u' },
  allowedCharsRegex: /[^a-zçğıöşü\s]/g,
  idealWpm: { min: 90, max: 160, center: 125, sigma: 40 },
  idealSyllablesPerSec: { min: 3.0, max: 5.5, center: 4.25, sigma: 1.5 },
  feedback: {
    excellent: 'Telaffuzun mükemmel! Harika iş çıkardın.',
    good: 'Telaffuzun iyi, birkaç sesi daha net söyleyebilirsin.',
    needsWork: 'Telaffuz üzerinde biraz daha çalışmalısın.',
    noSpeech: 'Konuşma algılanamadı.',
    childGreat: 'Harika!',
    childAlmost: 'Neredeyse!',
    childRetry: 'Tekrar dene!',
  },
};

/** Placeholder packs for future localization */
export const ENGLISH_LANGUAGE_PACK: LanguagePack = {
  code: 'en',
  label: 'English',
  whisperLanguage: 'en',
  vowels: ['a', 'e', 'i', 'o', 'u'],
  consonants: ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'w', 'x', 'y', 'z'],
  allPhonemes: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'],
  confusables: { r: ['l'], l: ['r'], b: ['p'], p: ['b'], d: ['t'], t: ['d'], s: ['z'], z: ['s'] },
  charMap: {},
  allowedCharsRegex: /[^a-z\s]/g,
  idealWpm: { min: 110, max: 180, center: 145, sigma: 45 },
  idealSyllablesPerSec: { min: 3.5, max: 6.0, center: 4.75, sigma: 1.5 },
  feedback: {
    excellent: 'Excellent pronunciation!',
    good: 'Good job — a few sounds could be clearer.',
    needsWork: 'Keep practicing your pronunciation.',
    noSpeech: 'No speech detected.',
    childGreat: 'Great!',
    childAlmost: 'Almost!',
    childRetry: 'Try again!',
  },
};

export const LANGUAGE_PACKS: Record<string, LanguagePack> = {
  tr: TURKISH_LANGUAGE_PACK,
  en: ENGLISH_LANGUAGE_PACK,
};

export function getLanguagePack(code = 'tr'): LanguagePack {
  return LANGUAGE_PACKS[code] ?? TURKISH_LANGUAGE_PACK;
}
