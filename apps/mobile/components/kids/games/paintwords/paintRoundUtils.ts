import type { AgeGroup } from '../../../../lib/kids/ageConfig';
import type { SpeechPrompt } from '../../../../lib/kids/games';

export interface PaintRegion {
  id: string;
  label: string;
  color: string;
  grayColor: string;
  top: string;
  left: string;
  width: number;
  height: number;
  borderRadius: number;
}

export interface PaintSubject {
  id: string;
  title: string;
  emoji: string;
  regions: PaintRegion[];
}

export interface PaintRound {
  id: string;
  regionId: string;
  targetWord: string;
  expectedText: string;
  hint: string;
}

const RABBIT_REGIONS: PaintRegion[] = [
  { id: 'ears', label: 'Kulaklar', color: '#F9A8D4', grayColor: '#9CA3AF', top: '8%', left: '28%', width: 56, height: 40, borderRadius: 20 },
  { id: 'face', label: 'Yüz', color: '#FBCFE8', grayColor: '#A8A29E', top: '22%', left: '32%', width: 80, height: 72, borderRadius: 36 },
  { id: 'body', label: 'Vücut', color: '#FFFFFF', grayColor: '#D1D5DB', top: '48%', left: '30%', width: 88, height: 70, borderRadius: 28 },
  { id: 'grass', label: 'Çimen', color: '#4ADE80', grayColor: '#9CA3AF', top: '72%', left: '10%', width: 200, height: 36, borderRadius: 8 },
  { id: 'sky', label: 'Gökyüzü', color: '#7DD3FC', grayColor: '#CBD5E1', top: '2%', left: '8%', width: 220, height: 48, borderRadius: 12 },
];

const CAT_REGIONS: PaintRegion[] = [
  { id: 'ears', label: 'Kulaklar', color: '#FBBF24', grayColor: '#9CA3AF', top: '10%', left: '30%', width: 52, height: 36, borderRadius: 16 },
  { id: 'face', label: 'Yüz', color: '#FDE68A', grayColor: '#A8A29E', top: '24%', left: '34%', width: 76, height: 68, borderRadius: 34 },
  { id: 'body', label: 'Vücut', color: '#F97316', grayColor: '#D1D5DB', top: '50%', left: '32%', width: 84, height: 64, borderRadius: 24 },
  { id: 'grass', label: 'Çimen', color: '#22C55E', grayColor: '#9CA3AF', top: '74%', left: '10%', width: 200, height: 32, borderRadius: 8 },
];

const SUBJECTS: Record<AgeGroup, PaintSubject[]> = {
  '3-5': [
    { id: 'rabbit', title: 'Tavşan', emoji: '🐰', regions: RABBIT_REGIONS },
    { id: 'cat', title: 'Kedi', emoji: '🐱', regions: CAT_REGIONS.slice(0, 4) },
  ],
  '6-8': [
    { id: 'rabbit', title: 'Tavşan', emoji: '🐰', regions: RABBIT_REGIONS },
    { id: 'fish', title: 'Balık', emoji: '🐟', regions: [
      { id: 'water', label: 'Su', color: '#38BDF8', grayColor: '#CBD5E1', top: '60%', left: '8%', width: 220, height: 48, borderRadius: 12 },
      { id: 'body', label: 'Vücut', color: '#F97316', grayColor: '#D1D5DB', top: '30%', left: '32%', width: 90, height: 56, borderRadius: 28 },
      { id: 'fin', label: 'Yüzgeç', color: '#EF4444', grayColor: '#9CA3AF', top: '28%', left: '58%', width: 40, height: 32, borderRadius: 8 },
      { id: 'eye', label: 'Göz', color: '#1F2937', grayColor: '#9CA3AF', top: '38%', left: '38%', width: 16, height: 16, borderRadius: 8 },
    ]},
  ],
  '9-12': [
    { id: 'rabbit', title: 'Tavşan', emoji: '🐰', regions: RABBIT_REGIONS },
    { id: 'house', title: 'Ev', emoji: '🏠', regions: [
      { id: 'roof', label: 'Çatı', color: '#EF4444', grayColor: '#9CA3AF', top: '12%', left: '28%', width: 100, height: 48, borderRadius: 8 },
      { id: 'walls', label: 'Duvarlar', color: '#FDE68A', grayColor: '#D1D5DB', top: '38%', left: '32%', width: 88, height: 72, borderRadius: 8 },
      { id: 'door', label: 'Kapı', color: '#92400E', grayColor: '#78716C', top: '52%', left: '42%', width: 32, height: 48, borderRadius: 4 },
      { id: 'garden', label: 'Bahçe', color: '#4ADE80', grayColor: '#9CA3AF', top: '72%', left: '10%', width: 200, height: 36, borderRadius: 8 },
    ]},
  ],
};

export function buildPaintSession(ageGroup: AgeGroup, prompts: SpeechPrompt[], count: number): { subject: PaintSubject; rounds: PaintRound[] } {
  const subject = SUBJECTS[ageGroup][0];
  const regions = subject.regions.slice(0, count);

  const rounds: PaintRound[] = regions.map((region, i) => {
    const prompt = prompts[i] ?? prompts[prompts.length - 1];
    const word = prompt?.displayText ?? region.label;
    return {
      id: `round-${i}`,
      regionId: region.id,
      targetWord: word,
      expectedText: prompt?.expectedText ?? word,
      hint: prompt?.hint ?? `"${word}" de ve ${region.label} bölgesini boya!`,
    };
  });

  return { subject, rounds };
}
