'use client';

import { useEffect, useState } from 'react';
import {
  fetchAdminDashboardStats, fetchGlobalAnalytics, fetchAdminUsers,
  fetchTherapistVerifications, exportCsv, exportPdfHtml,
} from '@/lib/admin';
import { PageHeader } from '@/components/admin/AdminWidgets';
import { Download, FileText } from 'lucide-react';

export default function AdminReportsPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const exportGrowthReport = async () => {
    setLoading('growth');
    const stats = await fetchAdminDashboardStats();
    exportPdfHtml('Logora Büyüme Raporu', [
      {
        heading: 'Kullanıcı Metrikleri',
        rows: [
          { label: 'Toplam Kullanıcı', value: String(stats.totalUsers) },
          { label: 'Aktif Kullanıcı', value: String(stats.activeUsers) },
          { label: 'DAU / WAU / MAU', value: `${stats.dailyActiveUsers} / ${stats.weeklyActiveUsers} / ${stats.monthlyActiveUsers}` },
          { label: 'Çocuk Profili', value: String(stats.childUsers) },
          { label: 'Ebeveyn', value: String(stats.parentAccounts) },
          { label: 'Terapist', value: String(stats.therapistAccounts) },
        ],
      },
      {
        heading: 'Gelir',
        rows: [
          { label: 'MRR', value: `₺${stats.revenueOverview.mrr}` },
          { label: 'B2B', value: `₺${stats.revenueOverview.b2b}` },
          { label: 'B2C', value: `₺${stats.revenueOverview.b2c}` },
          { label: 'Aktif Abonelik', value: String(stats.revenueOverview.activeSubscriptions) },
        ],
      },
    ]);
    setLoading(null);
  };

  const exportPerformanceReport = async () => {
    setLoading('performance');
    const analytics = await fetchGlobalAnalytics();
    exportPdfHtml('Logora Performans Raporu', [
      {
        heading: 'Platform Performansı',
        rows: [
          { label: 'Retention', value: `%${analytics.retentionRate}` },
          { label: 'Churn', value: `%${analytics.churnRate}` },
          { label: 'Egzersiz Tamamlama', value: `%${analytics.exerciseCompletionRate}` },
          { label: 'Ort. Seans Süresi', value: `${analytics.avgSessionLength} dk` },
          { label: 'Ödül Katılımı', value: String(analytics.rewardParticipation) },
        ],
      },
    ]);
    setLoading(null);
  };

  const exportUsersCsv = async () => {
    setLoading('users');
    const users = await fetchAdminUsers();
    exportCsv(users.map((u) => ({
      id: u.id, name: u.full_name, email: u.email, role: u.role, status: u.status,
    })), 'logora-users.csv');
    setLoading(null);
  };

  const exportTherapistsCsv = async () => {
    setLoading('therapists');
    const therapists = await fetchTherapistVerifications('all');
    exportCsv(therapists.map((t) => ({
      id: t.id, name: t.full_name, email: t.email, license: t.license_number, status: t.verification_status,
    })), 'logora-therapists.csv');
    setLoading(null);
  };

  const reports = [
    { id: 'growth', title: 'Büyüme Raporu', desc: 'Kullanıcı büyümesi, DAU/WAU/MAU, gelir özeti', action: exportGrowthReport, type: 'PDF' },
    { id: 'performance', title: 'Performans Raporu', desc: 'Retention, churn, egzersiz tamamlama, engagement', action: exportPerformanceReport, type: 'PDF' },
    { id: 'users', title: 'Kullanıcı Listesi', desc: 'Tüm kullanıcılar — rol, durum, aktivite', action: exportUsersCsv, type: 'CSV' },
    { id: 'therapists', title: 'Terapist Listesi', desc: 'Doğrulama durumu ve lisans bilgileri', action: exportTherapistsCsv, type: 'CSV' },
  ];

  return (
    <div>
      <PageHeader title="Rapor Merkezi" description="Sistem, büyüme ve performans raporlarını dışa aktarın" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                {r.type === 'PDF' ? <FileText size={18} className="text-indigo-600" /> : <Download size={18} className="text-indigo-600" />}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{r.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{r.desc}</p>
                <button
                  onClick={r.action}
                  disabled={loading === r.id}
                  className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <Download size={14} /> {loading === r.id ? 'Hazırlanıyor...' : `${r.type} İndir`}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
