import type { ContentExercise } from './types';
import { makeExercise } from './utils';

export const PHONEME_CONSONANTS = ['r', 's', 'ş', 'l', 'k', 'p', 't', 'd', 'n', 'm', 'b', 'f', 'v', 'g', 'h', 'c', 'ç', 'j', 'z'] as const;
export const SYLLABLE_VOWELS = ['a', 'e', 'i', 'o', 'u'] as const;

const PHONEME_WORDS: Record<string, string[]> = {
  r: ['araba', 'kardeş', 'portakal', 'resim', 'rakun', 'roket', 'renk', 'rüzgar', 'rahat', 'radyo', 'ruh', 'renkli', 'rağmen', 'rahatça', 'rutin', 'rehber', 'ritim', 'rol', 'roman', 'röportaj'],
  s: ['sokak', 'ses', 'su', 'sabah', 'sınıf', 'soru', 'sakin', 'sistem', 'serin', 'sıcak', 'süre', 'sade', 'sorumlu', 'sağlık', 'sevgi', 'sunum', 'sohbet', 'süreç', 'strateji', 'sosyal'],
  ş: ['şeker', 'şarkı', 'şehir', 'şimdi', 'şaka', 'şemsiye', 'şef', 'şans', 'şikayet', 'şöyle', 'şafak', 'şiddet', 'şüphe', 'şahit', 'şiir', 'şirket', 'şube', 'şoför', 'şampuan', 'şart'],
  l: ['limon', 'lale', 'lise', 'lütfen', 'lamba', 'lezzet', 'lokum', 'laboratuvar', 'lider', 'liste', 'lojistik', 'lüks', 'laf', 'lakap', 'leke', 'likör', 'lojman', 'luks', 'laborant', 'lavanta'],
  k: ['kalem', 'kedi', 'kitap', 'kış', 'koku', 'kavun', 'kavga', 'kavram', 'kontrol', 'kural', 'kuvvet', 'kıyafet', 'kırmızı', 'kısa', 'kıdem', 'klinik', 'kurs', 'kültür', 'kaynak', 'kazanç'],
  p: ['para', 'pazar', 'pencere', 'pilot', 'pasta', 'park', 'parti', 'patates', 'pazartesi', 'perde', 'piknik', 'plaj', 'program', 'proje', 'puan', 'profil', 'protokol', 'pratik', 'performans', 'pozisyon'],
  t: ['tabak', 'tarih', 'tatil', 'tebrik', 'telefon', 'temiz', 'terapi', 'teşekkür', 'toplantı', 'turizm', 'tavsiye', 'talep', 'takvim', 'tahmin', 'trend'],
  d: ['deniz', 'değer', 'dil', 'doktor', 'duygu', 'düzen', 'düşünce', 'danışman', 'değerlendirme', 'destek', 'detay', 'dinamik', 'doğa', 'dost', 'durum'],
  n: ['nefes', 'net', 'niyet', 'nokta', 'numara', 'nadir', 'nakit', 'nazik', 'nesne', 'not', 'normal', 'nitelik', 'nişan', 'nöbet', 'nutuk'],
  m: ['masa', 'merhaba', 'mesaj', 'müzik', 'mutluluk', 'mekan', 'model', 'motivasyon', 'muhabbet', 'müşteri', 'medya', 'metin', 'mikrofon', 'mola', 'muavin'],
  b: ['baba', 'bahçe', 'balık', 'banka', 'başarı', 'beceri', 'bilgi', 'birlik', 'bölüm', 'buluşma', 'bütçe', 'birey', 'birikim', 'baskı', 'bağımsız'],
  f: ['fikir', 'film', 'fiyat', 'form', 'fark', 'faaliyet', 'fırsat', 'fatura', 'festival', 'fonksiyon', 'frekans', 'fokus', 'fizik', 'flüt', 'forum'],
  v: ['vakit', 'vatan', 'vergi', 'video', 'vizyon', 'vurgu', 'vücut', 'viraj', 'vitamin', 'volkan', 'vokal', 'vize', 'vites', 'virüs', 'vaat'],
  g: ['gün', 'güzel', 'güven', 'giriş', 'görüş', 'gelişim', 'görev', 'grafik', 'garanti', 'gazete', 'gezi', 'gıda', 'görsel', 'güncel', 'gurme'],
  h: ['hayat', 'hava', 'harita', 'hedef', 'hikaye', 'hazır', 'hak', 'hizmet', 'hoşgeldin', 'haber', 'hal', 'hareket', 'hatırla', 'heyecan', 'huzur'],
  c: ['cuma', 'ciddi', 'cümle', 'cazibe', 'cihaz', 'caz', 'cam', 'cep', 'cilt', 'civar', 'cazip', 'cevap', 'cömert', 'cazibe', 'caz'],
  ç: ['çay', 'çalışma', 'çevre', 'çözüm', 'çanta', 'çiçek', 'çocuk', 'çift', 'çaba', 'çarpıcı', 'çeşit', 'çizgi', 'çekim', 'çarpan', 'çalışkan'],
  j: ['jilet', 'jenerik', 'judo', 'jazz', 'jargon', 'jeton', 'joker', 'jurnal', 'jenerasyon', 'jimnastik'],
  z: ['zaman', 'ziyaret', 'zorluk', 'zihin', 'zengin', 'zemin', 'zevk', 'zarf', 'zahmet', 'zirve', 'zincir', 'zamir', 'zooloji', 'zahire', 'zamana'],
};

export function buildArticulationExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  for (const phoneme of PHONEME_CONSONANTS) {
    for (const vowel of SYLLABLE_VOWELS) {
      const syllable = `${phoneme}${vowel}`;
      items.push(makeExercise({
        category: 'articulation',
        type: 'syllable',
        text: syllable,
        phonemeFocus: phoneme,
        difficulty: 1,
        estimatedSeconds: 5,
        tags: ['syllable-drill'],
      }));
      items.push(makeExercise({
        category: 'phoneme',
        type: 'syllable',
        text: `${syllable} · ${syllable} · ${syllable}`,
        phonemeFocus: phoneme,
        difficulty: 1,
        estimatedSeconds: 8,
        tags: ['syllable-repeat'],
      }));
    }

    const chain = SYLLABLE_VOWELS.map((v) => `${phoneme}${v}`).join(' — ');
    items.push(makeExercise({
      category: 'articulation',
      type: 'letter',
      text: chain,
      phonemeFocus: phoneme,
      difficulty: 1,
      estimatedSeconds: 12,
      tags: ['vowel-chain'],
    }));

    const words = PHONEME_WORDS[phoneme] ?? [];
    words.forEach((word, idx) => {
      const diff = (Math.floor(idx / 5) + 1) as 1 | 2 | 3 | 4;
      items.push(makeExercise({
        category: idx % 2 === 0 ? 'articulation' : 'phoneme',
        type: 'word',
        text: word,
        phonemeFocus: phoneme,
        difficulty: Math.min(4, diff) as 1 | 2 | 3 | 4,
        estimatedSeconds: 8,
        tags: ['word-drill'],
      }));
    });

    for (let s = 0; s < 8; s += 1) {
      const w1 = words[s % words.length] ?? `${phoneme}a`;
      const w2 = words[(s + 1) % words.length] ?? `${phoneme}e`;
      items.push(makeExercise({
        category: 'articulation',
        type: 'sentence',
        text: `${w1} ve ${w2} kelimelerini net söyleyin.`,
        phonemeFocus: phoneme,
        difficulty: 2,
        estimatedSeconds: 15,
        tags: ['word-pair'],
      }));
    }
  }

  return items;
}

export function getPhonemeWordBank(): Record<string, string[]> {
  return PHONEME_WORDS;
}
