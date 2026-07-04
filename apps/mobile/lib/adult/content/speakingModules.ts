import type { ContentExercise } from './types';
import { makeExercise } from './utils';

const INTRODUCTIONS = [
  'Merhaba, ben {name}. {city} yaşıyorum. {job} olarak çalışıyorum.',
  'Size kendimi tanıtmak istiyorum. Adım {name}, {field} alanında deneyimim var.',
  'Toplantıya katıldığım için mutluyum. Ben {name}, ekibe {role} olarak katılıyorum.',
];

const STORYTELLING = [
  'Geçen hafta başımdan geçen küçük bir olayı anlatayım...',
  'Çocukken yaşadığım unutulmaz bir anıyı paylaşmak istiyorum.',
  'Bu projenin arkasındaki hikayeyi kısaca anlatacağım.',
  'Bir gün yolda yürürken ilginç bir şey oldu...',
];

const PRESENTATIONS = [
  'Bugün sizlere {topic} konusunu anlatacağım.',
  'Sunumum üç bölümden oluşuyor: giriş, bulgular ve sonuç.',
  '{topic} hakkında yaptığımız çalışmanın özetini paylaşacağım.',
  'İlk olarak problemi tanımlayacağım, sonra çözümü sunacağım.',
];

const OPINIONS = [
  '{topic} konusunda şunu düşünüyorum: düzenli pratik şart.',
  'Bence {topic} günlük hayatta çok önemli.',
  'Farklı bir bakış açısı: {topic} sabır gerektirir.',
  'Deneyimlerime göre {topic} en iyi küçük adımlarla gelişir.',
];

const EXPLANATIONS = [
  '{topic} nedir? Kısaca açıklayayım.',
  '{topic} nasıl çalışır? Adım adım anlatacağım.',
  'Bir örnekle {topic} konusunu açıklayayım.',
  '{topic} için en önemli nokta tutarlılıktır.',
];

const TOPICS = [
  'iletişim', 'zaman yönetimi', 'takım çalışması', 'problem çözme', 'yaratıcılık',
  'sağlıklı yaşam', 'dijital dünya', 'öğrenme', 'motivasyon', 'stres yönetimi',
  'konuşma becerisi', 'empati', 'liderlik', 'adaptasyon', 'hedef belirleme',
  'verimlilik', 'mindfulness', 'network', 'geribildirim', 'sunum tekniği',
];

const NAMES = ['Ayşe', 'Mehmet', 'Zeynep', 'Ali', 'Elif', 'Can', 'Deniz', 'Selin'];
const CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];
const JOBS = ['mühendis', 'öğretmen', 'tasarımcı', 'danışman', 'terapist'];
const ROLES = ['proje üyesi', 'koordinatör', 'uzman', 'stajyer'];

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), tpl);
}

export function buildPublicSpeakingExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  INTRODUCTIONS.forEach((tpl, i) => {
    NAMES.forEach((name) => {
      CITIES.slice(0, 2).forEach((city) => {
        JOBS.slice(0, 2).forEach((job) => {
          items.push(makeExercise({
            category: 'public_speaking',
            type: 'task',
            text: fillTemplate(tpl, { name, city, job, field: job, role: 'uzman' }),
            difficulty: (i % 3 + 1) as 1 | 2 | 3,
            estimatedSeconds: 25,
            tags: ['introduction'],
          }));
        });
      });
    });
  });

  STORYTELLING.forEach((text) => {
    items.push(makeExercise({ category: 'public_speaking', type: 'task', text, difficulty: 2, estimatedSeconds: 40, tags: ['storytelling'] }));
  });

  for (const tpl of [...PRESENTATIONS, ...OPINIONS, ...EXPLANATIONS]) {
    TOPICS.forEach((topic, i) => {
      items.push(makeExercise({
        category: 'public_speaking',
        type: 'task',
        text: fillTemplate(tpl, { topic, name: NAMES[i % NAMES.length], city: CITIES[i % CITIES.length], job: JOBS[i % JOBS.length], field: JOBS[i % JOBS.length], role: ROLES[i % ROLES.length] }),
        difficulty: (Math.min(4, Math.floor(i / 5) + 2)) as 2 | 3 | 4,
        estimatedSeconds: 35,
        tags: ['presentation', 'opinion', 'explanation'],
      }));
    });
  }

  return items;
}

export function buildConfidenceExercises(): ContentExercise[] {
  const mirror = [
    'Aynada kendine bakarak: Bugün güçlü konuşacağım.',
    'Aynada: Sesim net, mesajım değerli.',
    'Aynada: Her cümle özgüven kazandırır.',
    'Aynada: Gülümse ve konuşmaya başla.',
  ];
  const emotional = [
    'Mutlu hissettiğin bir anı anlat.',
    'Gurur duyduğun bir başarıyı paylaş.',
    'Teşekkür etmek istediğin birini düşün ve söyle.',
    'Kendine teşekkür et: bugün buradasın.',
  ];
  const selfIntro = [
    '30 saniyede kendini tanıt.',
    'Üç kelimeyle kendini tanımla.',
    'Güçlü yönlerinden birini anlat.',
    'Gelecek hedeflerinden birini söyle.',
  ];
  const spontaneous = [
    'Rastgele konu: bugün hava nasıl?',
    'Spontane: en sevdiğin yemek nedir?',
    'Anında: bu hafta sonu ne yapacaksın?',
    'Doğaçlama: en son okuduğun kitap.',
    'Doğaçlama: bir film öner.',
    'Doğaçlama: sabah rutinin nedir?',
  ];

  const items: ContentExercise[] = [];
  mirror.forEach((text) => items.push(makeExercise({ category: 'confidence', type: 'phrase', text, difficulty: 1, estimatedSeconds: 15, tags: ['mirror'] })));
  emotional.forEach((text) => items.push(makeExercise({ category: 'confidence', type: 'task', text, difficulty: 2, estimatedSeconds: 30, tags: ['emotional'] })));
  selfIntro.forEach((text) => items.push(makeExercise({ category: 'confidence', type: 'task', text, difficulty: 2, estimatedSeconds: 35, tags: ['self-intro'] })));
  spontaneous.forEach((text, i) => items.push(makeExercise({ category: 'confidence', type: 'task', text, difficulty: (i % 3 + 2) as 2 | 3 | 4, estimatedSeconds: 25, tags: ['spontaneous'] })));

  return items;
}
