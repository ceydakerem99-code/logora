import type { ContentExercise } from './types';
import { makeExercise } from './utils';

const SLOW_PACING = [
  'Yavaş... başla... sonra... hızlan.',
  'Her... kelime... ayrı... söylenir.',
  'Dur... nefes al... devam et.',
  'Tempo... kontrol... altında.',
  'Acele... etme... net... konuş.',
];

const BREATHING_COORD = [
  'Nefes al — konuş — nefes al.',
  'İki kelime, nefes, iki kelime.',
  'Cümle sonunda nefes al.',
  'Konuşmadan önce doldur, sonra ver.',
  'Omuzları indir, nefes al, başla.',
];

const EASY_ONSET = [
  'Yumuşak başla: aaa-merhaba.',
  'İlk sesi hafif: sss-okak.',
  'Heceye nazik giriş: ra-ra-ra.',
  'Ses yavaş yükselir, sert değil.',
  'Başlangıç yumuşak, devam net.',
];

const PROLONGED = [
  'Kelimeyi uzat: meeerhaba.',
  'İlk hece uzun: kaaalem.',
  'Ses akışını sürdür, kesme.',
  'Uzat ve bırak, tekrar etme.',
  'Akıcı uzatma, kontrollü bitir.',
];

const RHYTHM_PACING = [
  'Ta — ta — ta — ta (eşit aralık)',
  'Her hece bir vuruş.',
  'Metronom tempoda konuş.',
  'Ritim sabit, vurgu hafif.',
  'Sayarak konuş: bir-iki-üç-dört.',
];

const STUTTER_PHRASES = [
  'K-k-kalem değil: kalem.',
  'Tekrar etmeden önce dur.',
  'Çene kaslarını gevşet.',
  'Kelimeye acele etme.',
  'Blok hissedince nefes al.',
  'Alternatif kelime kullanabilirsin.',
  'Göz temasını koru, devam et.',
  'Utanma, sakin devam et.',
];

export function buildStutteringExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];
  const groups = [
    { texts: SLOW_PACING, tag: 'slow-pacing', d: 1 },
    { texts: BREATHING_COORD, tag: 'breath-coord', d: 2 },
    { texts: EASY_ONSET, tag: 'easy-onset', d: 2 },
    { texts: PROLONGED, tag: 'prolonged', d: 3 },
    { texts: RHYTHM_PACING, tag: 'rhythm-pacing', d: 2 },
    { texts: STUTTER_PHRASES, tag: 'release', d: 2 },
  ];

  for (const g of groups) {
    g.texts.forEach((text, i) => {
      items.push(makeExercise({
        category: 'stuttering',
        type: 'phrase',
        text,
        difficulty: Math.min(4, g.d + (i % 2)) as 1 | 2 | 3 | 4,
        estimatedSeconds: 15,
        tags: ['stuttering', g.tag],
      }));
    });
  }

  return items;
}

export function buildBreathingExercises(): ContentExercise[] {
  const prompts = [
    'Derin nefes al. Dört saniye tut. Yavaşça ver.',
    'Omuzları gevşet. Burundan nefes al. Ağızdan ver.',
    'Konuşmadan önce üç derin nefes.',
    'Diyafram nefesi: karın şişer, göğüs sabit.',
    'Nefes al — tut — ver. Sakin kal.',
    'Her cümle öncesi kısa nefes.',
    'Stres anında: dur, nefes al, devam.',
    'Rahat nefes, rahat ses.',
  ];
  return prompts.map((text, i) => makeExercise({
    category: 'breathing',
    type: 'phrase',
    text,
    difficulty: 1,
    estimatedSeconds: 20,
    tags: ['breathing'],
  }));
}

export function buildRhythmExercises(): ContentExercise[] {
  const patterns = [
    'TA ta TA ta TA ta TA ta',
    'DA da DA da DA da DA da',
    'MA ma MA ma MA ma MA ma',
    'Her vuruş eşit: bir-iki-üç-dört',
    'Ritimli say: 1-2-3-4-5-6-7-8',
    'Vurgu ikinci hecede: ta-TA ta-TA',
    'Yavaş ritim, net vurgu.',
    'Metronom 60: her vuruş bir kelime.',
  ];
  const sentences = [
    'Bugün sakin ve ritmik konuşuyorum.',
    'Her kelime eşit sürede söylenir.',
    'Duraklama ritmin parçasıdır.',
    'Akıcı ritim güven verir.',
  ];

  const items: ContentExercise[] = [];
  patterns.forEach((text, i) => {
    items.push(makeExercise({ category: 'rhythm', type: 'phrase', text, difficulty: (i % 3 + 1) as 1 | 2 | 3, estimatedSeconds: 12, tags: ['rhythm'] }));
  });
  sentences.forEach((text) => {
    items.push(makeExercise({ category: 'rhythm', type: 'sentence', text, difficulty: 2, estimatedSeconds: 18, tags: ['rhythm'] }));
  });
  return items;
}
