import type { WeeklyReportData } from './types';
import type { TherapyReport } from '../kids/therapy/types';

export function generateWeeklyReport(params: {
  childId: string;
  childName: string;
  therapyReport: TherapyReport;
  sessionsThisWeek: number;
  streakDays: number;
  worldsCompleted: number;
  rewardsEarned: number;
  therapistNotes: string[];
  previousScore?: number;
}): WeeklyReportData {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);

  const scoreChange = params.previousScore
    ? params.therapyReport.overallScore - params.previousScore
    : 0;

  const strongest = params.therapyReport.strongestPhonemes.map(
    (p) => `${p.phoneme.toUpperCase()} sesi %${p.accuracy}`,
  );
  const problems = params.therapyReport.weakestPhonemes.map(
    (p) => `${p.phoneme.toUpperCase()} sesi geliştirilmeli (%${p.accuracy})`,
  );

  const consistency =
    params.therapyReport.consistencyTrend.length > 0
      ? Math.round(
          params.therapyReport.consistencyTrend.reduce((a, b) => a + b, 0) /
            params.therapyReport.consistencyTrend.length,
        )
      : params.therapyReport.overallScore;

  return {
    id: `week-${params.childId}-${now.toISOString().slice(0, 10)}`,
    childId: params.childId,
    childName: params.childName,
    weekLabel: `${weekStart.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} – ${now.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    periodStart: weekStart.toISOString(),
    periodEnd: now.toISOString(),
    sessionsCompleted: params.sessionsThisWeek,
    overallScore: params.therapyReport.overallScore,
    scoreChange,
    speechConsistency: consistency,
    strongestImprovements: strongest.length > 0 ? strongest : ['Düzenli pratik devam ediyor'],
    problemAreas: problems.length > 0 ? problems : ['Henüz yeterli veri yok'],
    therapistRecommendations: params.therapistNotes.length > 0
      ? params.therapistNotes
      : ['Haftalık seans hedefi: en az 3 oturum'],
    engagementLevel: params.therapyReport.advancementRate,
    streakDays: params.streakDays,
    worldsCompleted: params.worldsCompleted,
    rewardsEarned: params.rewardsEarned,
  };
}

export function formatWeeklyReportText(report: WeeklyReportData): string {
  return `
LOGORA KIDS — HAFTALIK TERAPİ RAPORU
=====================================
Çocuk: ${report.childName}
Dönem: ${report.weekLabel}

ÖZET
----
Seans sayısı: ${report.sessionsCompleted}
Genel skor: %${report.overallScore} (${report.scoreChange >= 0 ? '+' : ''}${report.scoreChange}%)
Konuşma tutarlılığı: %${report.speechConsistency}
Katılım seviyesi: %${report.engagementLevel}
Seri: ${report.streakDays} gün

GÜÇLÜ ALANLAR
-------------
${report.strongestImprovements.map((s) => `• ${s}`).join('\n')}

GELİŞTİRİLECEK ALANLAR
----------------------
${report.problemAreas.map((s) => `• ${s}`).join('\n')}

TERAPİST ÖNERİLERİ
------------------
${report.therapistRecommendations.map((s) => `• ${s}`).join('\n')}

MACERA İLERLEMESİ
-----------------
Tamamlanan dünyalar: ${report.worldsCompleted}
Kazanılan ödüller: ${report.rewardsEarned}

— Logora Kids Ebeveyn Raporu
`.trim();
}
