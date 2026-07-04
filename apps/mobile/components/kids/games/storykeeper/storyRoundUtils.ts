import type { AgeGroup } from '../../../../lib/kids/ageConfig';
import type { SpeechPrompt } from '../../../../lib/kids/games';

export interface StoryRound {
  id: string;
  before: string;
  after: string;
  correctWord: string;
  expectedText: string;
  hint: string;
  line: string;
}

const EXTRA_STORIES: Record<AgeGroup, StoryRound[]> = {
  '3-5': [
    { id: 's1', before: '', after: 'ormanda yaşıyordu.', correctWord: 'Panda', expectedText: 'Panda', hint: 'Sevimli bir ayı!', line: '___ ormanda yaşıyordu.' },
    { id: 's2', before: '', after: 'parlıyordu.', correctWord: 'Güneş', expectedText: 'Güneş', hint: 'Gökyüzünde parlak!', line: '___ parlıyordu.' },
    { id: 's3', before: 'Minik', after: 'uçtu.', correctWord: 'kelebek', expectedText: 'kelebek', hint: 'Renkli bir böcek!', line: 'Minik ___ uçtu.' },
  ],
  '6-8': [
    { id: 's4', before: 'Bir gün tavşan ormanda', after: '.', correctWord: 'koştu', expectedText: 'koştu', hint: 'Bacaklarınla hızlı hareket et!', line: 'Bir gün tavşan ormanda ___.' },
    { id: 's5', before: 'Kayıp', after: 'bulundu.', correctWord: 'kristal', expectedText: 'Kristal', hint: 'Parlayan bir hazine!', line: 'Kayıp ___ bulundu.' },
    { id: 's6', before: 'Büyük', after: 'başladı.', correctWord: 'macera', expectedText: 'Macera', hint: 'Heyecan verici bir yolculuk!', line: 'Büyük ___ başladı.' },
    { id: 's7', before: 'Sihirli kitap', after: 'açıldı.', correctWord: 'yavaşça', expectedText: 'yavaşça', hint: 'Hızlı değil — yavaşça!', line: 'Sihirli kitap ___ açıldı.' },
  ],
  '9-12': [
    { id: 's8', before: 'Bulmaca', after: 'kapıyı koruyordu.', correctWord: 'Koruyucu', expectedText: 'Koruyucu', hint: 'Patron koruyucu!', line: 'Bulmaca ___ kapıyı koruyordu.' },
    { id: 's9', before: 'Çalınan', after: 'geri geldi.', correctWord: 'kelime', expectedText: 'Kelime', hint: 'Cümlenin bir parçası!', line: 'Çalınan ___ geri geldi.' },
    { id: 's10', before: 'Kütüphanede', after: 'parladı.', correctWord: 'hikaye', expectedText: 'hikaye', hint: 'Okunacak bir masal!', line: 'Kütüphanede ___ parladı.' },
  ],
};

export function parsePromptToStory(prompt: SpeechPrompt, index: number): StoryRound {
  const text = prompt.displayText;
  const parts = text.split('___');
  const before = parts[0]?.trimEnd() ?? '';
  const after = parts[1]?.trimStart() ?? '';
  const word = prompt.expectedText;
  return {
    id: `prompt-${index}`,
    before: before ? `${before} ` : '',
    after: after ? (after.startsWith('.') || after.startsWith(',') ? after : ` ${after}`) : '.',
    correctWord: word,
    expectedText: word,
    hint: prompt.hint,
    line: text.includes('___') ? text : `${before}___${after}`,
  };
}

export function buildStoryRounds(ageGroup: AgeGroup, prompts: SpeechPrompt[], count: number): StoryRound[] {
  const fromPrompts = prompts.map((p, i) => parsePromptToStory(p, i));
  const pool = [...EXTRA_STORIES[ageGroup], ...fromPrompts];
  const unique: StoryRound[] = [];
  const seen = new Set<string>();
  for (const round of pool) {
    if (seen.has(round.line)) continue;
    seen.add(round.line);
    unique.push(round);
    if (unique.length >= count) break;
  }
  return unique.slice(0, count);
}
