import type { LanguagePack } from './languages/types';
import type {
  AudienceFeedback,
  FeedbackAudience,
  FluencyMetrics,
  PhonemeError,
  SpeedMetrics,
  WordScore,
} from './types';
import { getStrongestPhonemes, getWeakestPhonemes } from './phoneme-errors';

function baseTips(
  pronunciationScore: number,
  fluency: FluencyMetrics,
  speed: SpeedMetrics,
  wordScores: WordScore[],
  phonemeAnalysis: Record<string, number>,
  pack: LanguagePack,
): string[] {
  const tips: string[] = [];

  if (pronunciationScore >= 90) tips.push(pack.feedback.excellent);
  else if (pronunciationScore >= 70) tips.push(pack.feedback.good);
  else tips.push(pack.feedback.needsWork);

  const weak = getWeakestPhonemes(phonemeAnalysis);
  if (weak.length) tips.push(`Şu seslere dikkat et: ${weak.map((p) => `"${p}"`).join(', ')}.`);

  const missed = wordScores.filter((ws) => ws.accuracy < 50).map((ws) => ws.expected);
  if (missed.length > 0 && missed.length <= 3) {
    tips.push(`Şu kelimeleri tekrar dene: ${missed.map((w) => `"${w}"`).join(', ')}.`);
  } else if (missed.length > 3) {
    tips.push('Birçok kelimeyi kaçırdın; metni daha yavaş ve dikkatli okumayı dene.');
  }

  if (fluency.stutterCount > 0) tips.push('Tekrarlanan heceler var, daha akıcı konuşmaya çalış.');
  if (fluency.longPauseCount > 2) tips.push('Uzun duraklamalar var; cümleyi bir bütün olarak söylemeyi dene.');
  if (speed.pace === 'too_slow') tips.push('Biraz daha hızlı konuşabilirsin.');
  else if (speed.pace === 'too_fast') tips.push('Çok hızlı konuşuyorsun, biraz yavaşla.');

  return tips;
}

export function buildAudienceFeedback(
  pronunciationScore: number,
  overallScore: number,
  fluency: FluencyMetrics,
  speed: SpeedMetrics,
  wordScores: WordScore[],
  phonemeAnalysis: Record<string, number>,
  phonemeErrors: PhonemeError[],
  pack: LanguagePack,
): Record<FeedbackAudience, AudienceFeedback> {
  const tips = baseTips(pronunciationScore, fluency, speed, wordScores, phonemeAnalysis, pack);
  const weak = getWeakestPhonemes(phonemeAnalysis);
  const strong = getStrongestPhonemes(phonemeAnalysis);

  const childHeadline =
    overallScore >= 80 ? pack.feedback.childGreat :
    overallScore >= 55 ? pack.feedback.childAlmost :
    pack.feedback.childRetry;

  const mascotState: AudienceFeedback['mascotState'] =
    overallScore >= 80 ? 'celebrate' :
    overallScore >= 55 ? 'encourage' :
    'retry';

  return {
    child: {
      headline: childHeadline,
      messages: [childHeadline],
      encouragement: overallScore >= 80 ? 'Süpersin!' : 'Bir kez daha dene, yapabilirsin!',
      mascotState,
    },
    adult: {
      headline: overallScore >= 80 ? 'Güçlü performans' : 'Gelişim alanları var',
      messages: tips,
      encouragement: 'Her tekrar performansını güçlendirir.',
      weakPhonemes: weak,
      strongPhonemes: strong,
      suggestions: [
        fluency.smoothness < 70 ? 'Akıcılık için cümleleri bölmeden okumayı dene.' : '',
        speed.pace !== 'balanced' ? 'Konuşma hızını dengeli aralıkta tutmayı hedefle.' : '',
        weak.length ? `${weak.join(', ')} sesleri için yavaş tekrar egzersizleri yap.` : '',
      ].filter(Boolean),
    },
    therapist: {
      headline: 'Performans analizi',
      messages: tips,
      encouragement: 'Performans verisi — tanı amaçlı değildir.',
      weakPhonemes: weak,
      strongPhonemes: strong,
      suggestions: phonemeErrors.slice(0, 5).map(
        (e) => `${e.phoneme} sesi "${e.expectedIn}" kelimesinde %${e.accuracy} doğruluk${e.detectedAs ? ` (${e.detectedAs} benzeri)` : ''}`,
      ),
    },
    parent: {
      headline: overallScore >= 70 ? 'İyi ilerleme' : 'Pratik devam ediyor',
      messages: [
        overallScore >= 80 ? 'Çocuğunuz bu turda güçlü bir performans gösterdi.' :
        overallScore >= 55 ? 'Çocuğunuz iyi denedi, biraz daha pratik faydalı olacak.' :
        'Bu tur zordu — tekrar denemek normal ve faydalı.',
      ],
      encouragement: 'Tutarlı pratik en iyi gelişimi destekler.',
      weakPhonemes: weak.slice(0, 2),
      strongPhonemes: strong.slice(0, 2),
    },
  };
}
