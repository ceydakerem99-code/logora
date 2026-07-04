import type { AgeGroup } from '../ageConfig';
import type { TherapyDisorder, TherapyTask } from './types';

type StagePool = Record<string, Record<AgeGroup, TherapyTask[]>>;

function task(
  id: string,
  disorder: TherapyDisorder,
  stage: string,
  complexity: number,
  expectedText: string,
  displayText: string,
  hint: string,
  phonemes?: string[],
): TherapyTask {
  return {
    id,
    disorder,
    stage,
    complexity,
    expectedText,
    displayText,
    hint,
    examplePronunciation: expectedText,
    targetPhonemes: phonemes,
  };
}

function letterTasks(disorder: TherapyDisorder, stage: string, letters: [string, string][], baseComplexity: number): TherapyTask[] {
  return letters.map(([ph, word], i) =>
    task(`${disorder}-${stage}-l${i}`, disorder, stage, baseComplexity + i, word, word, `"${word}" de!`, [ph]),
  );
}

function soundTasks(disorder: TherapyDisorder, stage: string, sounds: string[], baseComplexity: number): TherapyTask[] {
  return sounds.map((s, i) => {
    const text = s.repeat(3);
    return task(`${disorder}-${stage}-s${i}`, disorder, stage, baseComplexity + i, text, text.toUpperCase(), `"${text}" sesini uzat!`, [s]);
  });
}

function sentenceTasks(disorder: TherapyDisorder, stage: string, sentences: string[], baseComplexity: number): TherapyTask[] {
  return sentences.map((s, i) =>
    task(`${disorder}-${stage}-sent${i}`, disorder, stage, baseComplexity + i, s, s, 'Cümleyi söyle!', undefined),
  );
}

const ARTICULATION_POOL: StagePool = {
  letter: {
    '3-5': letterTasks('articulation', 'letter', [['a', 'Arı'], ['o', 'Ok'], ['u', 'Uç'], ['e', 'El'], ['m', 'Mama']], 1),
    '6-8': letterTasks('articulation', 'letter', [['r', 'Roket'], ['k', 'Koala'], ['s', 'Sincap'], ['l', 'Lale'], ['t', 'Top']], 2),
    '9-12': letterTasks('articulation', 'letter', [['r', 'Rüzgar'], ['ç', 'Çiçek'], ['ş', 'Şimdi'], ['g', 'Güneş'], ['p', 'Pencere']], 3),
  },
  syllable: {
    '3-5': [task('art-syl-1', 'articulation', 'syllable', 3, 'Ma-ma', 'Ma-ma', 'Heceyi söyle!', ['m']), task('art-syl-2', 'articulation', 'syllable', 4, 'Pa-pa', 'Pa-pa', 'Heceyi söyle!', ['p']), task('art-syl-3', 'articulation', 'syllable', 4, 'Ko-ala', 'Ko-ala', 'Heceyi söyle!', ['k'])],
    '6-8': [task('art-syl-4', 'articulation', 'syllable', 5, 'Ro-ket', 'Ro-ket', 'Heceyi söyle!', ['r']), task('art-syl-5', 'articulation', 'syllable', 5, 'Pan-da', 'Pan-da', 'Heceyi söyle!', ['p']), task('art-syl-6', 'articulation', 'syllable', 6, 'Ke-le-bek', 'Ke-le-bek', 'Heceyi söyle!', ['k'])],
    '9-12': [task('art-syl-7', 'articulation', 'syllable', 7, 'Kris-tal', 'Kris-tal', 'Heceyi söyle!', ['k']), task('art-syl-8', 'articulation', 'syllable', 8, 'Macera', 'Ma-ce-ra', 'Heceyi söyle!', ['m'])],
  },
  word: {
    '3-5': letterTasks('articulation', 'word', [['k', 'Kedi'], ['a', 'Anne'], ['e', 'Elma'], ['o', 'Oyun']], 5),
    '6-8': letterTasks('articulation', 'word', [['r', 'Roket'], ['p', 'Panda'], ['l', 'Limon'], ['s', 'Sürahi']], 6),
    '9-12': letterTasks('articulation', 'word', [['k', 'Kelebek'], ['r', 'Araba'], ['s', 'Sincap'], ['g', 'Güneş']], 7),
  },
  sentence: {
    '3-5': sentenceTasks('articulation', 'sentence', ['Ben mutluyum', 'Bu bir elma', 'Panda uyuyor'], 7),
    '6-8': sentenceTasks('articulation', 'sentence', ['Bugün okula gittim', 'Panda yemek yedi', 'Roket fırladı'], 8),
    '9-12': sentenceTasks('articulation', 'sentence', ['Kristaller parlıyor', 'Maskotum benimle maceraya çıktı', 'Orman yeniden konuşuyor'], 9),
  },
  story: {
    '3-5': [task('art-st-1', 'articulation', 'story', 9, 'Panda ormanda yaşıyordu', 'Panda ormanda yaşıyordu', 'Hikayeyi söyle!')],
    '6-8': [task('art-st-2', 'articulation', 'story', 10, 'Kayıp kristal bulundu', 'Kayıp kristal bulundu', 'Hikayeyi söyle!')],
    '9-12': [task('art-st-3', 'articulation', 'story', 11, 'Koruyucu kapıyı koruyordu', 'Koruyucu kapıyı koruyordu', 'Hikayeyi söyle!')],
  },
};

const STUTTERING_POOL: StagePool = {
  breath: {
    '3-5': soundTasks('stuttering', 'breath', ['m', 's', 'f'], 1),
    '6-8': soundTasks('stuttering', 'breath', ['rrr', 'sss', 'fff'], 2),
    '9-12': soundTasks('stuttering', 'breath', ['rrrr', 'ssss', 'ffff'], 3),
  },
  pacing: {
    '3-5': [task('stut-pac-1', 'stuttering', 'pacing', 4, 'Yavaş', 'Ya-vaş', 'Yavaşça söyle!'), task('stut-pac-2', 'stuttering', 'pacing', 4, 'Sakin', 'Sa-kin', 'Sakin söyle!')],
    '6-8': [task('stut-pac-3', 'stuttering', 'pacing', 5, 'Nefes al', 'Ne-fes al', 'Tempoyu koru!'), task('stut-pac-4', 'stuttering', 'pacing', 5, 'Düzenli', 'Dü-zen-li', 'Düzenli söyle!')],
    '9-12': [task('stut-pac-5', 'stuttering', 'pacing', 6, 'Kontrollü konuş', 'Kon-trol-lü konuş', 'Tempoyu koru!')],
  },
  rhythm: {
    '3-5': letterTasks('stuttering', 'rhythm', [['k', 'Koş'], ['a', 'At'], ['e', 'Ev']], 6),
    '6-8': letterTasks('stuttering', 'rhythm', [['r', 'Ritim'], ['k', 'Koşu'], ['h', 'Hız']], 7),
    '9-12': letterTasks('stuttering', 'rhythm', [['a', 'Akıcı'], ['t', 'Tempo'], ['s', 'Ses']], 8),
  },
  phrase: {
    '3-5': sentenceTasks('stuttering', 'phrase', ['Ben konuşuyorum', 'Ses güzel'], 8),
    '6-8': sentenceTasks('stuttering', 'phrase', ['Bugün güzel bir gün', 'Ritmim iyi gidiyor'], 9),
    '9-12': sentenceTasks('stuttering', 'phrase', ['Akıcı konuşmak harika', 'Nefesimle birlikte söylüyorum'], 10),
  },
  conversation: {
    '3-5': sentenceTasks('stuttering', 'conversation', ['Merhaba nasılsın', 'Ben iyiyim teşekkürler'], 10),
    '6-8': sentenceTasks('stuttering', 'conversation', ['Bugün okulda ne yaptın', 'Arkadaşımla oynadım'], 11),
    '9-12': sentenceTasks('stuttering', 'conversation', ['Macera hakkında konuşalım', 'Kristalleri bulmak zordu ama başardık'], 12),
  },
};

const APRAXIA_POOL: StagePool = {
  imitation: {
    '3-5': letterTasks('apraxia', 'imitation', [['a', 'A'], ['o', 'O'], ['m', 'M']], 1),
    '6-8': letterTasks('apraxia', 'imitation', [['r', 'Rr'], ['k', 'Kk'], ['s', 'Ss']], 2),
    '9-12': letterTasks('apraxia', 'imitation', [['r', 'Rrr'], ['ç', 'Çç'], ['ş', 'Şş']], 3),
  },
  repetition: {
    '3-5': letterTasks('apraxia', 'repetition', [['k', 'Kedi'], ['a', 'Anne'], ['e', 'El']], 4),
    '6-8': letterTasks('apraxia', 'repetition', [['p', 'Panda'], ['r', 'Roket'], ['l', 'Lale']], 5),
    '9-12': letterTasks('apraxia', 'repetition', [['k', 'Kelebek'], ['s', 'Sincap'], ['g', 'Güneş']], 6),
  },
  sequence: {
    '3-5': [task('apr-seq-1', 'apraxia', 'sequence', 6, 'Ma Pa', 'Ma Pa', 'Sırayla söyle!'), task('apr-seq-2', 'apraxia', 'sequence', 7, 'Ko La', 'Ko La', 'Sırayla söyle!')],
    '6-8': [task('apr-seq-3', 'apraxia', 'sequence', 7, 'Ro Ke Pa', 'Ro Ke Pa', 'Sırayla söyle!'), task('apr-seq-4', 'apraxia', 'sequence', 8, 'Ke Le Bek', 'Ke Le Bek', 'Sırayla söyle!')],
    '9-12': [task('apr-seq-5', 'apraxia', 'sequence', 9, 'Kris Tal Mac', 'Kris Tal Mac', 'Sırayla söyle!')],
  },
  combination: {
    '3-5': sentenceTasks('apraxia', 'combination', ['Anne elma', 'Papa mama'], 8),
    '6-8': sentenceTasks('apraxia', 'combination', ['Panda koş', 'Roket uç'], 9),
    '9-12': sentenceTasks('apraxia', 'combination', ['Kristal parla', 'Macera başla'], 10),
  },
  sentence: {
    '3-5': sentenceTasks('apraxia', 'sentence', ['Ben mutluyum', 'Panda uyuyor'], 10),
    '6-8': sentenceTasks('apraxia', 'sentence', ['Bugün okula gittim', 'Roket fırladı'], 11),
    '9-12': sentenceTasks('apraxia', 'sentence', ['Maskotum benimle maceraya çıktı'], 12),
  },
};

const APHASIA_POOL: StagePool = {
  naming: {
    '3-5': letterTasks('aphasia', 'naming', [['k', 'Kedi'], ['a', 'Anne'], ['e', 'Elma']], 1),
    '6-8': letterTasks('aphasia', 'naming', [['p', 'Panda'], ['r', 'Roket'], ['g', 'Güneş']], 2),
    '9-12': letterTasks('aphasia', 'naming', [['k', 'Kristal'], ['m', 'Macera'], ['g', 'Koruyucu']], 3),
  },
  matching: {
    '3-5': [task('aph-mat-1', 'aphasia', 'matching', 4, 'Arı', 'Arı = 🐝', 'Eşleştir ve söyle!'), task('aph-mat-2', 'aphasia', 'matching', 4, 'Ok', 'Ok = 🏹', 'Eşleştir ve söyle!')],
    '6-8': [task('aph-mat-3', 'aphasia', 'matching', 5, 'Panda', 'Panda = 🐼', 'Eşleştir ve söyle!'), task('aph-mat-4', 'aphasia', 'matching', 5, 'Roket', 'Roket = 🚀', 'Eşleştir ve söyle!')],
    '9-12': [task('aph-mat-5', 'aphasia', 'matching', 6, 'Kristal', 'Kristal = 💎', 'Eşleştir ve söyle!')],
  },
  word_finding: {
    '3-5': [task('aph-wf-1', 'aphasia', 'word_finding', 6, 'Panda', '___ ormanda yaşıyordu.', 'Eksik kelime: Panda'), task('aph-wf-2', 'aphasia', 'word_finding', 7, 'Güneş', '___ parlıyordu.', 'Eksik kelime: Güneş')],
    '6-8': [task('aph-wf-3', 'aphasia', 'word_finding', 7, 'Kristal', 'Kayıp ___ bulundu.', 'Eksik kelime: Kristal'), task('aph-wf-4', 'aphasia', 'word_finding', 8, 'Macera', 'Büyük ___ başladı.', 'Eksik kelime: Macera')],
    '9-12': [task('aph-wf-5', 'aphasia', 'word_finding', 9, 'Koruyucu', 'Bulmaca ___ kapıyı koruyordu.', 'Eksik kelime: Koruyucu')],
  },
  sentence_completion: {
    '3-5': sentenceTasks('aphasia', 'sentence_completion', ['Ben mutluyum', 'Bu bir elma'], 8),
    '6-8': sentenceTasks('aphasia', 'sentence_completion', ['Bugün okula gittim', 'Panda yemek yedi'], 9),
    '9-12': sentenceTasks('aphasia', 'sentence_completion', ['Kristaller parlıyor', 'Dünya yeniden konuşuyor'], 10),
  },
  storytelling: {
    '3-5': [task('aph-st-1', 'aphasia', 'storytelling', 10, 'Panda ormanda yaşıyordu', 'Panda ormanda yaşıyordu', 'Hikayeyi anlat!')],
    '6-8': [task('aph-st-2', 'aphasia', 'storytelling', 11, 'Kayıp kristal bulundu', 'Kayıp kristal bulundu', 'Hikayeyi anlat!')],
    '9-12': [task('aph-st-3', 'aphasia', 'storytelling', 12, 'Seslerin Koruyucusu oldum', 'Seslerin Koruyucusu oldum', 'Hikayeyi anlat!')],
  },
};

const PHONOLOGICAL_POOL: StagePool = {
  sound_awareness: {
    '3-5': soundTasks('phonological', 'sound_awareness', ['a', 'o', 'm'], 1),
    '6-8': soundTasks('phonological', 'sound_awareness', ['r', 'k', 's'], 2),
    '9-12': soundTasks('phonological', 'sound_awareness', ['r', 'ç', 'ş'], 3),
  },
  sound_correction: {
    '3-5': letterTasks('phonological', 'sound_correction', [['k', 'Kedi'], ['t', 'Top'], ['p', 'Papa']], 4),
    '6-8': letterTasks('phonological', 'sound_correction', [['r', 'Roket'], ['s', 'Sürahi'], ['l', 'Limon']], 5),
    '9-12': letterTasks('phonological', 'sound_correction', [['r', 'Rüzgar'], ['s', 'Sincap'], ['k', 'Kelebek']], 6),
  },
  word_correction: {
    '3-5': letterTasks('phonological', 'word_correction', [['k', 'Kedi'], ['a', 'Anne'], ['e', 'Elma']], 7),
    '6-8': letterTasks('phonological', 'word_correction', [['r', 'Roket'], ['p', 'Panda'], ['l', 'Lale']], 8),
    '9-12': letterTasks('phonological', 'word_correction', [['k', 'Kelebek'], ['r', 'Araba'], ['s', 'Sincap']], 9),
  },
  phrase_correction: {
    '3-5': sentenceTasks('phonological', 'phrase_correction', ['Ben mutluyum', 'Bu bir elma'], 9),
    '6-8': sentenceTasks('phonological', 'phrase_correction', ['Bugün okula gittim', 'Panda yemek yedi'], 10),
    '9-12': sentenceTasks('phonological', 'phrase_correction', ['Kristaller parlıyor', 'Orman konuşuyor'], 11),
  },
};

const DYSLEXIA_POOL: StagePool = {
  letter_recognition: {
    '3-5': letterTasks('dyslexia', 'letter_recognition', [['a', 'A'], ['b', 'B'], ['c', 'C']], 1),
    '6-8': letterTasks('dyslexia', 'letter_recognition', [['r', 'R'], ['k', 'K'], ['s', 'S']], 2),
    '9-12': letterTasks('dyslexia', 'letter_recognition', [['r', 'R'], ['ç', 'Ç'], ['ş', 'Ş']], 3),
  },
  sound_matching: {
    '3-5': [task('dys-sm-1', 'dyslexia', 'sound_matching', 4, 'Arı', 'A = Arı', 'Sesi eşleştir!'), task('dys-sm-2', 'dyslexia', 'sound_matching', 4, 'Ok', 'O = Ok', 'Sesi eşleştir!')],
    '6-8': [task('dys-sm-3', 'dyslexia', 'sound_matching', 5, 'Roket', 'R = Roket', 'Sesi eşleştir!'), task('dys-sm-4', 'dyslexia', 'sound_matching', 5, 'Koala', 'K = Koala', 'Sesi eşleştir!')],
    '9-12': [task('dys-sm-5', 'dyslexia', 'sound_matching', 6, 'Kristal', 'K = Kristal', 'Sesi eşleştir!')],
  },
  word_reading: {
    '3-5': letterTasks('dyslexia', 'word_reading', [['k', 'Kedi'], ['m', 'Mavi'], ['s', 'Sarı']], 6),
    '6-8': letterTasks('dyslexia', 'word_reading', [['y', 'Yeşil'], ['m', 'Mor'], ['t', 'Turuncu']], 7),
    '9-12': letterTasks('dyslexia', 'word_reading', [['p', 'Pembe'], ['g', 'Gri'], ['b', 'Beyaz']], 8),
  },
  sentence_reading: {
    '3-5': sentenceTasks('dyslexia', 'sentence_reading', ['Ben mutluyum', 'Bu bir elma'], 8),
    '6-8': sentenceTasks('dyslexia', 'sentence_reading', ['Bugün okula gittim', 'Panda yemek yedi'], 9),
    '9-12': sentenceTasks('dyslexia', 'sentence_reading', ['Kristaller parlıyor', 'Maskotum maceraya çıktı'], 10),
  },
  story_reading: {
    '3-5': [task('dys-sr-1', 'dyslexia', 'story_reading', 10, 'Panda ormanda yaşıyordu', 'Panda ormanda yaşıyordu', 'Hikayeyi oku!')],
    '6-8': [task('dys-sr-2', 'dyslexia', 'story_reading', 11, 'Kayıp kristal bulundu', 'Kayıp kristal bulundu', 'Hikayeyi oku!')],
    '9-12': [task('dys-sr-3', 'dyslexia', 'story_reading', 12, 'Dünya yeniden konuşuyor', 'Dünya yeniden konuşuyor', 'Hikayeyi oku!')],
  },
};

export const TASK_POOLS: Record<TherapyDisorder, StagePool> = {
  articulation: ARTICULATION_POOL,
  stuttering: STUTTERING_POOL,
  apraxia: APRAXIA_POOL,
  aphasia: APHASIA_POOL,
  phonological: PHONOLOGICAL_POOL,
  dyslexia: DYSLEXIA_POOL,
};

const RECENT_AVOID_COUNT = 6;

export function selectRotatedTasks(
  pool: TherapyTask[],
  recentTaskIds: string[],
  gameId: string,
): TherapyTask[] {
  if (pool.length === 0) return [];

  const recentSet = new Set(recentTaskIds.slice(-RECENT_AVOID_COUNT));
  const fresh = pool.filter((t) => !recentSet.has(t.id));
  const source = fresh.length >= 2 ? fresh : pool;

  const shuffled = [...source].sort(() => Math.random() - 0.5);
  const gameBonus = shuffled.filter((t) => t.id.includes(gameId.split('-')[0] ?? ''));
  const primary = gameBonus.length >= 2 ? gameBonus : shuffled;

  return primary.slice(0, Math.max(3, Math.min(5, primary.length)));
}

export function getAllTasksForDisorder(disorder: TherapyDisorder): TherapyTask[] {
  const pool = TASK_POOLS[disorder];
  const all: TherapyTask[] = [];
  for (const stage of Object.values(pool)) {
    for (const ageTasks of Object.values(stage)) {
      all.push(...ageTasks);
    }
  }
  return all;
}
