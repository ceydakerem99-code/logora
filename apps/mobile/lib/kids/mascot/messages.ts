import type { MascotType } from '@logora/shared/types/database';
import type { WorldId } from '../worlds';
import type { MascotEvent } from './types';

type MessageBank = Partial<Record<MascotEvent, string[]>>;

/** Core messages per mascot personality */
export const MASCOT_MESSAGES: Record<MascotType, MessageBank> = {
  panda: {
    greeting: [
      'Merhaba dostum! Bugün birlikte harika bir maceraya çıkacağız.',
      'Seni görmek çok güzel. Hazır mısın?',
    ],
    return: [
      'Seni özledim! Tekrar birlikteyiz.',
      'Hoş geldin! Maceraya kaldığımız yerden devam edelim.',
    ],
    goodbye: [
      'Yarın görüşürüz! İyi dinlen.',
      'Güle güle! Seninle olmak çok güzeldi.',
    ],
    task_intro: [
      'Hadi birlikte deneyelim. Acele etme, ben yanındayım.',
      'Bu görevi birlikte yapabiliriz. Hazır mısın?',
    ],
    success: [
      'Harika söyledin! Çok gurur duyuyorum.',
      'Mükemmel! Sen gerçekten çok iyisin.',
    ],
    retry: [
      'Sorun değil. Dinle ve birlikte tekrar deneyelim.',
      'Neredeyse! Doğru örneği dinle, sonra tekrar söyle.',
    ],
    thinking: ['Hmm, bir düşüneyim...', 'İlginç bir ses! Birlikte çözelim.'],
    world_enter: ['Bu dünya çok güzel. Merak etme, yanındayım.'],
    celebrate: ['Yaşasın! Harika bir iş çıkardın!', 'Kutlama zamanı!'],
    victory: ['Sen bir kahramansın! Kristali kurtardık!', 'Büyük zafer! Seninle gurur duyuyorum.'],
  },
  fox: {
    greeting: [
      'Hey! Bugün süper bir macera bizi bekliyor!',
      'Hazır mısın? Koşarak başlayalım!',
    ],
    return: [
      'Sonunda geldin! Hadi hemen başlayalım!',
      'Seni bekliyordum! Macera devam ediyor!',
    ],
    goodbye: ['Yarın daha hızlı koşarız! Görüşürüz!', 'Gitmeden önce bir high-five! 👋'],
    task_intro: [
      'Hadi bakalım! Bu sesi patlat!',
      'Görev zamanı! Cesur ol, ben yanındayım!',
    ],
    success: ['Vay be! Süpersin!', 'Harika! Tam bir şampiyon gibi!'],
    retry: ['Neredeyse! Bir kez daha dene — yaparsın!', 'Dinle ve tekrar! Bu sefer olacak!'],
    thinking: ['Hmm, ilginç...', 'Bir saniye, bir fikrim var!'],
    world_enter: ['Vay! Burası harika görünüyor!'],
    celebrate: ['Woohoo! Parti zamanı!', 'Dans edelim!'],
    victory: ['KAZANDIK! Sen en iyisisin!', 'Kristal bizim! Yaşasın!'],
  },
  owl: {
    greeting: [
      'Merhaba. Bugün yeni sesler keşfedeceğiz.',
      'Hoş geldin. Birlikte öğrenmeye hazır mısın?',
    ],
    return: [
      'Tekrar hoş geldin. Kaldığımız yerden devam edelim.',
      'Seni görmek güzel. Bugün ne öğreneceğiz?',
    ],
    goodbye: ['Yarın görüşürüz. Öğrendiklerini hatırla.', 'İyi dinlen. Bilgi dinlenince yerleşir.'],
    task_intro: [
      'Dikkatle dinle, sonra tekrar et.',
      'Bu görevde doğru sesi bulmamız gerekiyor.',
    ],
    success: ['Doğru! Çok iyi telaffuz.', 'Mükemmel analiz! Devam edelim.'],
    retry: ['Neredeyse doğru. Dinle: doğru örneği tekrar edeceğim.', 'Bir ipucu: sesi yavaşça ve net söyle.'],
    thinking: ['Hmm, bu sesi tanıyorum...', 'Bir dakika, bir fikrim var.'],
    world_enter: ['Bu dünyada dikkatli keşfedelim.'],
    celebrate: ['Harika bir başarı!', 'Bilgi kristalleşti!'],
    victory: ['Zafer! Kristal geri döndü.', 'Mükemmel strateji! Kazandık.'],
  },
  rabbit: {
    greeting: [
      'Yaaay! Merhabaaa! Bugün çok eğlenceli olacak!',
      'Hop hop! Seni görmek süper!',
    ],
    return: [
      'SENİ ÖZLEDİM! Hadi oynayalım!',
      'Geri geldin! Hop hop hop!',
    ],
    goodbye: ['Yarın görüşürüüüz! Bye bye!', 'Gitmeden bir sarılma! 🤗'],
    task_intro: [
      'Hadi hadi! Bu kelimeyi söyle bakalım!',
      'Görev görev görev! Çok heyecanlıyım!',
    ],
    success: ['YAŞASIN! Süpersin süpersin!', 'Vay canına! Dans edelim!'],
    retry: ['Oooo neredeyse! Bir daha dene!', 'Dinle dinle — sonra hop hop tekrar!'],
    thinking: ['Hmm hmm hmm...', 'Dur bir dakika... aha!'],
    world_enter: ['Vay vay vay! Burası muhteşem!'],
    celebrate: ['PARTİ PARTİ PARTİ!', 'Konfeti konfeti!'],
    victory: ['KAZANDIK KAZANDIK KAZANDIK!', 'Kristal geri geldi! Hop hop!'],
  },
};

/** World-specific flavor appended or substituted */
export const WORLD_MASCOT_FLAVOR: Partial<Record<WorldId, Partial<Record<MascotType, Partial<Record<MascotEvent, string[]>>>>>> = {
  'whisper-forest': {
    panda: { world_enter: ['Orman çok huzurlu. Merakla keşfedelim.'] },
    fox: { world_enter: ['Ormanda koşmak harika! Hadi!'] },
    owl: { world_enter: ['Fısıltı Ormanı... her sesin bir sırrı var.'] },
    rabbit: { world_enter: ['Orman! Orman! Acaba ne bulacağız?!'] },
  },
  'space-echo': {
    panda: { world_enter: ['Uzay sessiz ama heyecan verici.'] },
    fox: { world_enter: ['Roket gibi fırlayalım!'] },
    owl: { world_enter: ['Yankıları dinleyelim — her ses bir ipucu.'] },
    rabbit: { world_enter: ['Uzayda zıplamak ister misin?!'] },
  },
  'bubble-ocean': {
    panda: { world_enter: ['Deniz kabarcıkları gibi sakin olalım.'] },
    fox: { world_enter: ['Baloncuk avı! En hızlı biz olacağız!'] },
    owl: { world_enter: ['Su altında sesler farklı yankılanır.'] },
    rabbit: { world_enter: ['Baloncuk baloncuk! Yüzmek istiyorum!'] },
  },
  'candy-kingdom': {
    panda: { world_enter: ['Şeker diyarı! Tatlı bir macera.'] },
    fox: { world_enter: ['Şekerler! Hadi keşfedelim!'] },
    owl: { world_enter: ['Her şekerin bir kelimesi var...'] },
    rabbit: { world_enter: ['ŞEKERRRR! Yiyebilir miyiz?!'] },
  },
  'magic-library': {
    panda: { world_enter: ['Kütüphane sessiz... birlikte okuyalım.'] },
    fox: { world_enter: ['Kitaplar! Hikaye zamanı!'] },
    owl: { world_enter: ['Bilgi hazinesi! Her kitap bir ipucu.'] },
    rabbit: { world_enter: ['Kitaplar! Resimli olanları seviyorum!'] },
  },
  'dream-mountain': {
    panda: { world_enter: ['Dağ yüksek ama birlikte çıkarız.'] },
    fox: { world_enter: ['Zirveye koş! Cesur ol!'] },
    owl: { world_enter: ['Rüya Dağı... strateji gerektirir.'] },
    rabbit: { world_enter: ['Dağa tırmanmak! Hop hop zıpla!'] },
  },
  'reward-island': {
    panda: { world_enter: ['Ödül Adası! Hak ettiğin hazineler burada.'] },
    fox: { world_enter: ['Hazine adası! Hadi koş!'] },
    owl: { world_enter: ['Ödüller emekle kazanılır. Gurur duy.'] },
    rabbit: { world_enter: ['Hazineeeee! Partiiii!'] },
  },
};

export function pickMessage(messages: string[], seed = 0): string {
  if (messages.length === 0) return '';
  return messages[Math.abs(seed) % messages.length];
}
