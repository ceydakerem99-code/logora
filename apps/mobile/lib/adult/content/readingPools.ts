import type { ContentExercise } from './types';
import { makeExercise } from './utils';

const SHORT_PARAGRAPHS = [
  'Sabah erken kalktım. Pencereden dışarı baktım. Hava güzeldi. Yürüyüş yapmak istedim.',
  'Kedim pencere kenarında oturuyor. Kuşları izliyor. Sakin ve mutlu görünüyor.',
  'Bugün markete gittim. Ekmek, süt ve meyve aldım. Eve dönerken komşumla selamlaştım.',
  'Telefonum çaldı. Arkadaşım arıyordu. Buluşma planı yaptık. Cumartesi görüşeceğiz.',
  'Akşam yemeğinde ailemle oturdum. Günümüzü anlattık. Birlikte vakit geçirmek güzeldi.',
];

const MEDIUM_PARAGRAPHS = [
  'Konuşma terapisi düzenli pratik gerektirir. Her gün kısa seanslar büyük fark yaratır. Nefes kontrolü ve tempo çalışması akıcılığı destekler. Sabırlı olmak önemlidir.',
  'İş yerinde net iletişim başarının anahtarıdır. Toplantılarda sakin konuşmak, mesajı doğru iletmek için gereklidir. Dinleyiciler kısa ve anlaşılır cümleleri tercih eder.',
  'Seyahat etmek yeni kültürler tanımamızı sağlar. Farklı şehirlerde farklı aksanlar duyarız. Bu deneyimler konuşma becerilerimizi zenginleştirir.',
  'Sağlıklı yaşam dengeli beslenme ve egzersizle mümkündür. Nefes egzersizleri stresi azaltır. Konuşma pratiği öncesi nefes almak faydalıdır.',
  'Teknoloji hayatımızı kolaylaştırır. Video görüşmeleri uzaktan iletişimi mümkün kılar. Mikrofon kalitesi net konuşmayı destekler.',
];

const STORIES = [
  'Ali her sabah parka giderdi. Orada kuş seslerini dinler, derin nefes alırdı. Bir gün mikrofonunu alıp kendi hikayesini anlatmaya karar verdi. İlk cümle zordu ama devam etti. Dinleyiciler onu destekledi.',
  'Zeynep iş görüşmesine hazırlanıyordu. Aynada kendini tanıttı, sorulara cevap verdi. Her tekrar özgüvenini artırdı. Görüşmede sakin kaldı ve başarılı oldu.',
  'Mehmet kekeme ile mücadele ediyordu. Terapisti yavaş tempo ve nefes teknikleri öğretti. Haftalar sonra toplantıda sunum yaptı. Her kelime bilinçli ve netti.',
];

const DIALOGUES = [
  'A: Merhaba, nasılsınız?\nB: İyiyim, teşekkür ederim. Siz?\nA: Ben de iyiyim. Bugün hava çok güzel.',
  'A: Randevu almak istiyorum.\nB: Hangi gün size uygun?\nA: Salı öğleden sonra olabilir.\nB: Saat üç uygun mu?\nA: Evet, uygundur.',
  'A: Menüyü alabilir miyim?\nB: Tabii, buyurun.\nA: Çorba ve salata rica ederim.\nB: İçecek?\nA: Su lütfen.',
  'A: Toplantıya hoş geldiniz.\nB: Teşekkürler, ben Ayşe.\nA: Tanıştığıma memnun oldum.\nB: Ben de. Projeyi birlikte yürütelim.',
];

const INFORMATIVE = [
  'Türkiye\'de konuşma terapisi hizmetleri giderek yaygınlaşmaktadır. Erken müdahale çocuklarda ve yetişkinlerde olumlu sonuçlar verir. Düzenli ev pratiği süreci hızlandırır.',
  'Nefes kontrolü konuşmanın temelidir. Diyafram nefesi ses kalitesini artırır. Stres anında birkaç derin nefes sakinleşmeye yardımcı olur.',
  'Akıcı konuşma tempo, ritim ve duraklamaların uyumudur. Bilinçli duraklama kekeme ile karıştırılmamalıdır. Dinleyici için mesaj net olmalıdır.',
];

const DIFFICULTY_MAP: { texts: string[]; difficulty: 1 | 2 | 3 | 4; type: 'paragraph' | 'story' | 'dialogue'; seconds: number }[] = [
  { texts: SHORT_PARAGRAPHS, difficulty: 1, type: 'paragraph', seconds: 30 },
  { texts: MEDIUM_PARAGRAPHS, difficulty: 2, type: 'paragraph', seconds: 45 },
  { texts: STORIES, difficulty: 3, type: 'story', seconds: 60 },
  { texts: DIALOGUES, difficulty: 2, type: 'dialogue', seconds: 40 },
  { texts: INFORMATIVE, difficulty: 3, type: 'paragraph', seconds: 50 },
];

export function buildReadingPoolExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  for (const block of DIFFICULTY_MAP) {
    block.texts.forEach((text) => {
      items.push(makeExercise({
        category: 'reading',
        type: block.type,
        text,
        difficulty: block.difficulty,
        estimatedSeconds: block.seconds,
        tags: ['reading', block.type],
      }));
      if (block.difficulty >= 2) {
        items.push(makeExercise({
          category: 'reading',
          type: block.type,
          text: `${text} Tekrar okuyun: net ve sakin.`,
          difficulty: Math.min(4, block.difficulty + 1) as 2 | 3 | 4,
          estimatedSeconds: block.seconds + 15,
          tags: ['reading', 'repeat'],
        }));
      }
    });
  }

  return items;
}
