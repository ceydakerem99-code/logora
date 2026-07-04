import type { ChildAnalytics, TherapistReportData } from './types';
import type { ReportType } from '../types/database';

export function generateTherapistReport(
  analytics: ChildAnalytics,
  reportType: ReportType,
  periodStart: string,
  periodEnd: string,
  therapistNotes: string[] = [],
): TherapistReportData {
  const { speechPerformance, consistency, phonemes, insights } = analytics;

  const pronunciationChange =
    speechPerformance.pronunciationHistory.length >= 2
      ? speechPerformance.pronunciationHistory[speechPerformance.pronunciationHistory.length - 1].value -
        speechPerformance.pronunciationHistory[0].value
      : 0;

  const fluencyChange =
    speechPerformance.fluencyHistory.length >= 2
      ? speechPerformance.fluencyHistory[speechPerformance.fluencyHistory.length - 1].value -
        speechPerformance.fluencyHistory[0].value
      : 0;

  const consistencyScore = Math.min(
    100,
    consistency.sessionsThisWeek * 15 + consistency.streakDays * 5,
  );

  const strongestAreas = phonemes.strongest.map(
    (p) => `${p.phoneme.toUpperCase()} sesi %${p.accuracy}`,
  );
  const weakAreas = phonemes.weakest.map(
    (p) => `${p.phoneme.toUpperCase()} sesi (%${p.accuracy})`,
  );

  const defaultRecommendations = [
    insights.overallTrend === 'declining'
      ? 'Seans sıklığını artırın ve zorlayıcı görevleri geçici olarak azaltın.'
      : 'Mevcut terapi planına devam edin.',
    phonemes.problemSounds.length > 0
      ? `Bu hafta odak: ${phonemes.problemSounds.slice(0, 2).map((p) => p.phoneme.toUpperCase()).join(', ')} sesleri`
      : 'Genel telaffuz pratiğine devam.',
  ];

  const summaryParts = [
    `${analytics.childName} — ${analytics.disorderLabel} programı`,
    `Toplam ${analytics.overallProgress.totalSessions} seans, seviye ${analytics.currentLevel}`,
    `Genel trend: ${insights.overallTrend === 'improving' ? 'iyileşme' : insights.overallTrend === 'declining' ? 'düşüş' : 'stabil'}`,
  ];

  const periodLabel =
    reportType === 'weekly'
      ? 'Haftalık'
      : reportType === 'monthly'
        ? 'Aylık'
        : 'Özel Dönem';

  return {
    childId: analytics.childId,
    childName: analytics.childName,
    reportType,
    periodStart,
    periodEnd,
    overallScore: speechPerformance.currentPronunciation || analytics.engagementScore,
    summary: summaryParts.join('. ') + '.',
    notes: therapistNotes.join('\n'),
    progress: {
      sessionsCompleted: consistency.sessionsThisWeek,
      consistencyScore,
      pronunciationChange,
      fluencyChange,
      strongestAreas: strongestAreas.length > 0 ? strongestAreas : ['Henüz yeterli veri yok'],
      weakAreas: weakAreas.length > 0 ? weakAreas : ['Belirgin zayıf alan tespit edilmedi'],
      recommendations:
        therapistNotes.length > 0 ? therapistNotes : defaultRecommendations,
    },
  };
}

export function formatReportAsText(report: TherapistReportData): string {
  const typeLabel =
    report.reportType === 'weekly'
      ? 'HAFTALIK'
      : report.reportType === 'monthly'
        ? 'AYLIK'
        : 'ÖZEL DÖNEM';

  return `
LOGORA — ${typeLabel} TERAPİ RAPORU
=====================================
Danışan: ${report.childName}
Dönem: ${new Date(report.periodStart).toLocaleDateString('tr-TR')} – ${new Date(report.periodEnd).toLocaleDateString('tr-TR')}

ÖZET
----
${report.summary}

Genel Skor: %${report.overallScore}
Seans (dönem): ${report.progress.sessionsCompleted}
Tutarlılık: %${report.progress.consistencyScore}
Telaffuz değişimi: ${report.progress.pronunciationChange >= 0 ? '+' : ''}${report.progress.pronunciationChange}%
Akıcılık değişimi: ${report.progress.fluencyChange >= 0 ? '+' : ''}${report.progress.fluencyChange}%

GÜÇLÜ ALANLAR
-------------
${report.progress.strongestAreas.map((s) => `• ${s}`).join('\n')}

GELİŞTİRİLECEK ALANLAR
----------------------
${report.progress.weakAreas.map((s) => `• ${s}`).join('\n')}

TERAPİ ÖNERİLERİ
----------------
${report.progress.recommendations.map((s) => `• ${s}`).join('\n')}

TERAPİST NOTLARI
----------------
${report.notes || '—'}

— Logora Terapist Raporu
`.trim();
}

export function formatReportAsHtml(report: TherapistReportData): string {
  const text = formatReportAsText(report);
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8"/>
  <title>Logora Terapist Raporu — ${report.childName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 40px; color: #1F2937; max-width: 720px; margin: 0 auto; }
    h1 { color: #7C3AED; font-size: 20px; }
    .meta { color: #6B7280; font-size: 14px; margin-bottom: 24px; }
    .section { margin-bottom: 20px; }
    .section h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #9CA3AF; border-bottom: 1px solid #E5E7EB; padding-bottom: 6px; }
    .footer { margin-top: 40px; font-size: 12px; color: #9CA3AF; }
  </style>
</head>
<body>
  <h1>Logora Terapist Raporu</h1>
  <div class="meta">${report.childName} · ${new Date(report.periodStart).toLocaleDateString('tr-TR')} – ${new Date(report.periodEnd).toLocaleDateString('tr-TR')}</div>
  <div>${escaped}</div>
  <div class="footer">Logora Speech Therapy Platform</div>
</body>
</html>`;
}
