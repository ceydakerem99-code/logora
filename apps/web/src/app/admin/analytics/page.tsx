'use client';

import { useEffect, useState } from 'react';
import { fetchGlobalAnalytics, type GlobalAnalytics } from '@/lib/admin';
import { PageHeader, AdminMetricCard } from '@/components/admin/AdminWidgets';
import { TrendingUp, TrendingDown, Clock, Target, Globe, Users, Stethoscope } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<GlobalAnalytics | null>(null);

  useEffect(() => {
    fetchGlobalAnalytics().then(setAnalytics);
  }, []);

  if (!analytics) return <div className="text-center py-32 text-slate-400">Analitik yükleniyor...</div>;

  return (
    <div>
      <PageHeader title="Global Analitik" description="Retention, churn, engagement ve platform performansı" />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 mb-8">
        <AdminMetricCard icon={TrendingUp} label="Retention" value={`%${analytics.retentionRate}`} accent="bg-emerald-600" />
        <AdminMetricCard icon={TrendingDown} label="Churn" value={`%${analytics.churnRate}`} accent="bg-red-600" />
        <AdminMetricCard icon={Clock} label="Ort. Seans Süresi" value={`${analytics.avgSessionLength} dk`} accent="bg-blue-600" />
        <AdminMetricCard icon={Target} label="Egzersiz Tamamlama" value={`%${analytics.exerciseCompletionRate}`} accent="bg-indigo-600" />
        <AdminMetricCard icon={Globe} label="Dünya Tamamlama" value={`%${analytics.worldCompletionRate}`} accent="bg-violet-600" />
        <AdminMetricCard icon={Users} label="Çocuk Engagement" value={analytics.childEngagement} accent="bg-sky-600" />
        <AdminMetricCard icon={Users} label="Yetişkin Engagement" value={analytics.adultEngagement} accent="bg-purple-600" />
        <AdminMetricCard icon={Stethoscope} label="Aktif Terapist" value={analytics.therapistActivity} accent="bg-teal-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Engagement Trendi (7 Gün)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={analytics.engagementTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="child" stroke="#0EA5E9" strokeWidth={2} name="Çocuk" />
              <Line type="monotone" dataKey="adult" stroke="#8B5CF6" strokeWidth={2} name="Yetişkin" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Retention Kohortları</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={analytics.retentionCohorts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="retained" fill="#6366F1" radius={[4, 4, 0, 0]} name="Retention %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
