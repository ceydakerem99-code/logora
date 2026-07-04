import type { ContentExercise } from './types';
import { makeExercise } from './utils';

const SCENARIOS: { scenario: string; prompts: string[]; difficulty: 2 | 3 | 4 }[] = [
  {
    scenario: 'ordering_food',
    difficulty: 2,
    prompts: [
      'Garsona sipariş verin: çorba ve salata istiyorsunuz.',
      'Menüden öneri isteyin ve seçiminizi yapın.',
      'Hesabı isteyin ve teşekkür edin.',
      'Alerjiniz olduğunu belirterek sipariş verin.',
      'Yanlış gelen siparişi nazikçe düzeltin.',
    ],
  },
  {
    scenario: 'directions',
    difficulty: 2,
    prompts: [
      'Yoldan geçene en yakın eczaneyi sorun.',
      'Otobüs durağının nerede olduğunu öğrenin.',
      'Haritada göstererek yol tarifi isteyin.',
      'Metro istasyonuna nasıl gidileceğini sorun.',
    ],
  },
  {
    scenario: 'job_interview',
    difficulty: 4,
    prompts: [
      'Kendinizi tanıtın ve pozisyona neden uygun olduğunuzu söyleyin.',
      'Zorlu bir durumu nasıl yönettiğinizi anlatın.',
      '5 yıl sonra kendinizi nerede görüyorsunuz?',
      'En güçlü yönünüz ve gelişim alanınız nedir?',
      'Neden bu şirkette çalışmak istiyorsunuz?',
    ],
  },
  {
    scenario: 'appointment',
    difficulty: 2,
    prompts: [
      'Doktor randevusu almak için arayın.',
      'Salı günü saat üç uygun mu diye sorun.',
      'Randevunuzu iptal etmek istediğinizi bildirin.',
      'Randevu saatini değiştirmek isteyin.',
    ],
  },
  {
    scenario: 'phone_call',
    difficulty: 3,
    prompts: [
      'Resmi bir kurumu arayıp bilgi alın.',
      'Mesaj bırakın: geri aranmak istiyorsunuz.',
      'Yanlış numara aradığınızı fark edip özür dileyin.',
      'Müşteri hizmetlerine şikayetinizi iletin.',
    ],
  },
  {
    scenario: 'presentation',
    difficulty: 4,
    prompts: [
      '3 dakikalık proje sunumuna giriş yapın.',
      'Slayt geçişinde dinleyiciye soru sorun.',
      'Sunumu özetleyip teşekkür edin.',
      'Zor bir soruya sakin cevap verin.',
    ],
  },
  {
    scenario: 'meeting',
    difficulty: 3,
    prompts: [
      'Toplantıda fikrinizi kısaca paylaşın.',
      'Katılımcılara soru yöneltin.',
      'Önceki konuşmacıya katıldığınızı söyleyin.',
      'Sonraki adımları özetleyin.',
    ],
  },
];

export function buildRealLifeExercises(): ContentExercise[] {
  const items: ContentExercise[] = [];

  for (const { scenario, prompts, difficulty } of SCENARIOS) {
    prompts.forEach((text) => {
      items.push(makeExercise({
        category: 'public_speaking',
        type: 'task',
        text,
        difficulty,
        estimatedSeconds: 35,
        tags: ['real-life', scenario],
      }));
    });
  }

  return items;
}
