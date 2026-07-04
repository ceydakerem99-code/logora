'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { fetchDashboardStats, type TherapistDashboardStats } from '@/lib/therapist';
import { MetricCard, EngagementBadge, PatientTypeBadge, SeverityBadge } from '@/components/therapist/ClinicalWidgets';
import {
  Users, UserCheck, Baby, UserRound, Calendar, ClipboardCheck,
  AlertTriangle, FileText, TrendingUp, ArrowRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';

export default function DashboardHomePage() {
  const router = useRouter();
  const [stats, setStats] = useState<TherapistDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { isTherapistOnboarded } = await import('@/lib/therapist');
      const onboarded = await isTherapistOnboarded(session.user.id);
      if (!onboarded) {
        router.push('/dashboard/onboarding');
        return;
      }

      const data = await fetchDashboardStats(session.user.id);
      setStats(data);
      setLoading(false);
    })();
  }, [router]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="text-gray-400 text-sm">Klinik panel yükleniyor...</div>
      </div>
    );
  }

  const sessionChart = [
    { day: 'Pzt', sessions: Math.max(1, Math.floor(stats.weeklySessions * 0.12)) },
    { day: 'Sal', sessions: Math.max(1, Math.floor(stats.weeklySessions * 0.18)) },
    { day: 'Çar', sessions: Math.max(1, Math.floor(stats.weeklySessions * 0.15)) },
    { day: 'Per', sessions: Math.max(1, Math.floor(stats.weeklySessions * 0.2)) },
    { day: 'Cum', sessions: Math.max(1, Math.floor(stats.weeklySessions * 0.16)) },
    { day: 'Cmt', sessions: Math.max(0, Math.floor(stats.weeklySessions * 0.1)) },
    { day: 'Paz', sessions: Math.max(0, Math.floor(stats.weeklySessions * 0.09)) },
  ];

  const patientMix = [
    { name: 'Çocuk', count: stats.childPatients, fill: '#0EA5E9' },
    { name: 'Yetişkin', count: stats.adultPatients, fill: '#8B5CF6' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Klinik Genel Bakış</h1>
        <p className="text-sm text-gray-500 mt-1">Danışan portföyü, seans aktivitesi ve klinik uyarılar</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard icon={Users} label="Toplam Danışan" value={stats.totalPatients} accent="bg-slate-700" />
        <MetricCard icon={UserCheck} label="Aktif Danışan" value={stats.activePatients} accent="bg-emerald-600" sub="Bu hafta seans yapan" />
        <MetricCard icon={Baby} label="Çocuk Danışan" value={stats.childPatients} accent="bg-sky-600" />
        <MetricCard icon={UserRound} label="Yetişkin Danışan" value={stats.adultPatients} accent="bg-violet-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard icon={Calendar} label="Haftalık Seans" value={stats.weeklySessions} accent="bg-primary" />
        <MetricCard icon={ClipboardCheck} label="Bekleyen İnceleme" value={stats.pendingReviews} accent="bg-amber-500" />
        <MetricCard
          icon={AlertTriangle}
          label="Uyarılar"
          value={stats.alertCount}
          accent="bg-red-500"
          sub={stats.alertCount > 0 ? 'Aksiyon gerekli' : 'Tüm danışanlar stabil'}
        />
        <MetricCard icon={FileText} label="Yeni Raporlar" value={stats.newReports} accent="bg-orange-500" sub="Son 7 gün" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900">Haftalık Seans Trendi</h3>
              <p className="text-xs text-gray-400">Günlük seans dağılımı</p>
            </div>
            <TrendingUp size={18} className="text-primary" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={sessionChart}>
              <defs>
                <linearGradient id="sessionGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="sessions" stroke="#6366F1" fill="url(#sessionGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Danışan Dağılımı</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={patientMix} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={60} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Son Danışanlar</h3>
            <Link href="/dashboard/patients" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
              Tümü <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-2">
            {stats.recentPatients.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">Henüz danışan yok</p>
            ) : (
              stats.recentPatients.map((p) => (
                <Link
                  key={p.linkId}
                  href={`/dashboard/patients/${p.childId ?? p.patientId}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center shrink-0">
                    <span className="text-primary font-bold">{p.childName[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">{p.childName}</p>
                      <PatientTypeBadge type={p.patientType} />
                    </div>
                    <p className="text-xs text-gray-400">{p.disorderLabel} · {p.lastActivityLabel}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">%{p.overallScore}</p>
                    <EngagementBadge status={p.streakStatus} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Yaklaşan Görevler</h3>
            <Link href="/dashboard/schedule" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
              Takvim <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-2">
            {stats.upcomingSchedules.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">Yaklaşan görev yok</p>
            ) : (
              stats.upcomingSchedules.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{s.patientName}</p>
                    <p className="text-xs text-gray-500">{s.title}</p>
                  </div>
                  <span className="text-xs text-primary font-medium shrink-0">
                    {new Date(s.dueAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {stats.recentAlerts.length > 0 && (
        <div className="card border-amber-100 bg-amber-50/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-600" />
              Klinik Uyarılar
            </h3>
            <Link href="/dashboard/alerts" className="text-primary text-sm font-medium hover:underline">
              Tüm uyarılar →
            </Link>
          </div>
          <div className="space-y-2">
            {stats.recentAlerts.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-gray-100">
                <SeverityBadge severity={a.severity} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{a.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{a.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
