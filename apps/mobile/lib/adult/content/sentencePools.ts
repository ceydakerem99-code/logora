import type { ContentExercise } from './types';
import { makeExercise } from './utils';

const SHORT = [
  'Bugün sakin konuşuyorum.',
  'Sesim net ve güçlü.',
  'Her heceyi tamamlıyorum.',
  'Nefesim düzenli.',
  'Tempom sabit.',
  'Dinleyicim beni anlıyor.',
  'Kendime güveniyorum.',
  'Acele etmiyorum.',
  'Cümlelerim akıcı.',
  'Telaffuzum gelişiyor.',
];

const MEDIUM = [
  'Bugün kendimi konuşmaya hazır hissediyorum ve her cümleyi sakin bir tempoda söylüyorum.',
  'Konuşurken nefesimi düzenliyor, duraklamalarımı bilinçli kullanıyorum.',
  'Zor kelimelerde yavaşlayıp netleşiyor, sonra tempoma geri dönüyorum.',
  'Omuzlarımı gevşeterek sesimi dinleyiciye taşıyorum.',
  'Her kelimeyi tamamlamadan bir sonrakine geçmiyorum.',
  'Akıcılığımı geliştirmek için her gün düzenli pratik yapıyorum.',
  'Konuşmam değerli ve dinleyiciler beni dikkatle dinliyor.',
  'Duraksamalarım düşünce arasıdır, kekeme değildir.',
  'Ses tonumu sabit tutarak mesajımı net iletiyorum.',
  'Pratik yaptıkça özgüvenim artıyor ve konuşmak kolaylaşıyor.',
];

const LONG = [
  'Bugün kendimi konuşmaya hazır hissediyorum. Her cümleyi sakin ve net bir tempoda söylüyorum. Nefesimi düzenleyerek akıcı konuşuyorum ve dinleyicimle göz teması kuruyorum.',
  'Konuşma pratiğim her geçen gün gelişiyor. Zor kelimelerde yavaşlıyor, kolay kelimelerde tempomu koruyorum. Sesim güçlü, mesajım anlaşılır ve tutarlı.',
  'Topluluk önünde konuşurken nefes kontrolü en önemli aracımdır. Derin nefes alır, omuzlarımı gevşetir ve kelimelerimi bilinçli seçerim. Her duraklama anlamlıdır.',
  'Telaffuz çalışmalarım sayesinde zor fonemlerde daha az zorlanıyorum. Her tekrar bir adım ileri götürüyor. Sabırlı ve tutarlı olmak sonuç getiriyor.',
  'Gerçek hayat konuşmalarında da pratiğimi uyguluyorum. Market, telefon ve toplantılarda sakin kalıyorum. Konuşmak bir beceri ve geliştirilebilir.',
];

const FLUENCY_TEMPLATES = [
  '{topic} hakkında düşününce kendimi daha hazır hissediyorum.',
  'Bugün {topic} konusunda net konuşacağım.',
  '{topic} ile ilgili deneyimlerimi paylaşmak istiyorum.',
  '{topic} benim için önemli bir konu.',
];

const TOPICS = [
  'iş', 'aile', 'sağlık', 'seyahat', 'hobiler', 'eğitim', 'teknoloji', 'spor',
  'müzik', 'kitaplar', 'yemek', 'doğa', 'şehir hayatı', 'gelecek planları',
  'arkadaşlık', 'motivasyon', 'günlük rutin', 'hedefler', 'başarı', 'öğrenme',
];

const SPEED = [
  'Yavaş başla, net bitir.',
  'Her kelime eşit sürede.',
  'Hızlanmadan önce netleş.',
  'Tempo sabit, vurgu net.',
  'Kısa cümle, net telaffuz.',
  'Ritmik konuş, acele etme.',
  'Metronom gibi konuş.',
  'Hız kontrolü elimde.',
];

const CONFIDENCE = [
  'Sesim duyulabilir ve değerli.',
  'Bugün kendimi ifade edeceğim.',
  'Her cümle bir adım ileri.',
  'Hata yapsam da devam ederim.',
  'Konuşmam anlamlı ve etkili.',
  'Dinleyiciler beni anlıyor.',
  'Özgüvenim her gün artıyor.',
  'Kendimi savunabilirim.',
];

export function buildSentencePoolExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  SHORT.forEach((text) => {
    items.push(makeExercise({ category: 'fluency', type: 'sentence', text, difficulty: 1, estimatedSeconds: 12, tags: ['short'] }));
    items.push(makeExercise({ category: 'speed', type: 'sentence', text, difficulty: 1, estimatedSeconds: 10, tags: ['short', 'speed'] }));
    items.push(makeExercise({ category: 'confidence', type: 'sentence', text, difficulty: 1, estimatedSeconds: 12, tags: ['short', 'confidence'] }));
  });

  MEDIUM.forEach((text, i) => {
    const d = (Math.min(3, Math.floor(i / 3) + 2)) as 2 | 3;
    items.push(makeExercise({ category: 'fluency', type: 'sentence', text, difficulty: d, estimatedSeconds: 20, tags: ['medium'] }));
    items.push(makeExercise({ category: 'articulation', type: 'sentence', text, difficulty: d, estimatedSeconds: 22, tags: ['medium', 'articulation'] }));
  });

  LONG.forEach((text, i) => {
    items.push(makeExercise({ category: 'fluency', type: 'sentence', text, difficulty: 3, estimatedSeconds: 35, tags: ['long'] }));
    items.push(makeExercise({ category: 'speed', type: 'sentence', text, difficulty: 4, estimatedSeconds: 30, tags: ['long', 'speed'] }));
  });

  FLUENCY_TEMPLATES.forEach((tpl) => {
    TOPICS.forEach((topic) => {
      items.push(makeExercise({
        category: 'fluency',
        type: 'sentence',
        text: tpl.replace('{topic}', topic),
        difficulty: 2,
        estimatedSeconds: 18,
        tags: ['generated', 'fluency'],
      }));
    });
  });

  SPEED.forEach((text, i) => {
    items.push(makeExercise({ category: 'speed', type: 'phrase', text, difficulty: (i % 3 + 1) as 1 | 2 | 3, estimatedSeconds: 10, tags: ['pacing'] }));
  });

  CONFIDENCE.forEach((text) => {
    items.push(makeExercise({ category: 'confidence', type: 'phrase', text, difficulty: 1, estimatedSeconds: 12, tags: ['confidence'] }));
  });

  return items;
}
