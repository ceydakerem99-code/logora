export interface LanguagePack {
  code: string;
  label: string;
  whisperLanguage: string;
  vowels: readonly string[];
  consonants: readonly string[];
  allPhonemes: readonly string[];
  confusables: Record<string, string[]>;
  charMap: Record<string, string>;
  allowedCharsRegex: RegExp;
  idealWpm: { min: number; max: number; center: number; sigma: number };
  idealSyllablesPerSec: { min: number; max: number; center: number; sigma: number };
  feedback: {
    excellent: string;
    good: string;
    needsWork: string;
    noSpeech: string;
    childGreat: string;
    childAlmost: string;
    childRetry: string;
  };
}
