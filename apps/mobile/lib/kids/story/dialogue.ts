import type { MascotType } from '@logora/shared/types/database';
import type { StoryDialogueContext } from './types';

const DIALOGUE: Record<MascotType, Record<StoryDialogueContext['event'], string[]>> = {
  panda: {
    intro: ['Kayıp kristali bulmalıyız!', 'Endişelenme, yanındayım.', 'Birlikte yapacağız.'],
    explore: ['Her ses bir ipucu...', 'Dikkatli dinle.', 'Harika keşif!'],
    mistake: ['Sorun değil, tekrar deneyelim.', 'O kelime biraz bozuk sesliyor...', 'Doğru örneği dinle.'],
    success: ['Harika iş!', 'Güçleniyorsun!', 'Gurur duyuyorum!'],
    boss: ['Koruyucu bizi test ediyor — korkma.', 'Birlikte geçeriz.', 'İpucunu dinle.'],
    crystal: ['Kristal parladı!', 'Sesler geri geliyor!', 'Devam edelim.'],
    finale: ['Sen Seslerin Koruyucusu oldun!', 'Muhteşem bir maceraydı.', 'Gurur duyuyorum!'],
    replay: ['Tekrar oynamak harika fikir!', 'Pratik yapmak seni güçlendirir.'],
  },
  fox: {
    intro: ['Macera zamanı!', 'Kristal avına çıkalım!', 'Hadi koş!'],
    explore: ['Vay! Burası harika!', 'Bir şeyler parlıyor!', 'Keşfe devam!'],
    mistake: ['Neredeyse! Bir daha!', 'Hızlıca tekrar dene!', 'Yaparsın!'],
    success: ['Süpersin!', 'Vay canına!', 'Devam devam!'],
    boss: ['Boss zamanı! Cesur ol!', 'Geçeriz, endişe yok!', 'İpucu: net konuş!'],
    crystal: ['Kristal bizim!', 'Yaşasın!', 'Sonraki dünya!'],
    finale: ['KAZANDIK! Dünya konuşuyor!', 'Sen kahramansın!', 'Parti zamanı!'],
    replay: ['Tekrar koşalım!', 'Daha hızlı olacağız!'],
  },
  owl: {
    intro: ['Bu dünyada bir sırrı çözeceğiz.', 'Kristali bulmak için dinlemeliyiz.', 'Hazır mısın?'],
    explore: ['İlginç bir ses...', 'Burada bir ipucu var.', 'Devam edelim.'],
    mistake: ['Neredeyse doğru. Tekrar dene.', 'Ses biraz karışık — net söyle.', 'İpucu: yavaşça.'],
    success: ['Mükemmel analiz!', 'Doğru telaffuz!', 'Devam et.'],
    boss: ['Koruyucu bilgelik testi yapıyor.', 'Dinle ve cevapla.', 'Strateji: sakin ol.'],
    crystal: ['Kristal enerjisi arttı.', 'Bilgi kristalleşti.', 'İlerleme kaydettik.'],
    finale: ['Tüm kristaller bir arada.', 'Sen gerçek bir Koruyucusun.', 'Hikaye tamamlandı.'],
    replay: ['Tekrar çalışmak bilgiyi pekiştirir.', 'Pratik mükemmelleştirir.'],
  },
  rabbit: {
    intro: ['Yaaay macera!', 'Kristal avı!', 'Hop hop gidelim!'],
    explore: ['Vay vay vay!', 'Acaba ne bulacağız?!', 'Hop hop keşif!'],
    mistake: ['Oooo neredeyse!', 'Tekrar dene hop hop!', 'Sorun değil!'],
    success: ['YAŞASIN!', 'Süpersin süpersin!', 'Dans edelim!'],
    boss: ['Boss boss boss!', 'Korkma hop hop!', 'Birlikte yaparız!'],
    crystal: ['Kristal parladı parladı!', 'Sesler geri geldi!', 'Devam devam!'],
    finale: ['KORUYUCU OLDUN!', 'Dünya konuşuyor konuşuyor!', 'Parti partiiii!'],
    replay: ['Tekrar oynayalım!', 'Hop hop pratik!'],
  },
};

export function resolveStoryDialogue(ctx: StoryDialogueContext): string {
  const pool = DIALOGUE[ctx.mascot]?.[ctx.event] ?? DIALOGUE.panda[ctx.event];
  const line = pool[Math.floor(Math.random() * pool.length)];
  if (ctx.childName && ctx.event === 'intro') {
    return `${ctx.childName}, ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
  }
  return line;
}
