'use client';

import { useEffect, useState } from 'react';
import { fetchAdminDashboardStats, type AdminDashboardStats } from '@/lib/admin';
import { AdminMetricCard } from '@/components/admin/AdminWidgets';
import {
  Users, UserCheck, Baby, UserRound, Heart, Stethoscope,
  Activity, Calendar, CalendarDays, Mic, Trophy, MessageSquare,
  DollarSign, TrendingUp,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const ROLE_COLORS = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);

  useEffect(() => {
    fetchAdminDashboardStats().then(setStats);
  }, []);

  if (!stats) {
    return <div className="text-center py-32 text-slate-400">Kontrol merkezi yükleniyor...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Genel Bakış</h1>
        <p className="text-sm text-slate-500 mt-1">Logora ekosisteminin operasyonel kontrol merkezi</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        <AdminMetricCard icon={Users} label="Toplam Kullanıcı" value={stats.totalUsers} accent="bg-slate-800" />
        <AdminMetricCard icon={UserCheck} label="Aktif Kullanıcı" value={stats.activeUsers} accent="bg-emerald-600" />
        <AdminMetricCard icon={Baby} label="Çocuk Profili" value={stats.childUsers} accent="bg-sky-600" />
        <AdminMetricCard icon={UserRound} label="Yetişkin" value={stats.adultUsers} accent="bg-violet-600" />
        <AdminMetricCard icon={Heart} label="Ebeveyn" value={stats.parentAccounts} accent="bg-pink-600" />
        <AdminMetricCard icon={Stethoscope} label="Terapist" value={stats.therapistAccounts} accent="bg-teal-600" />
        <AdminMetricCard icon={Activity} label="Günlük Aktif (DAU)" value={stats.dailyActiveUsers} accent="bg-indigo-600" />
        <AdminMetricCard icon={Calendar} label="Haftalık Aktif (WAU)" value={stats.weeklyActiveUsers} accent="bg-indigo-500" />
        <AdminMetricCard icon={CalendarDays} label="Aylık Aktif (MAU)" value={stats.monthlyActiveUsers} accent="bg-indigo-400" />
        <AdminMetricCard icon={TrendingUp} label="Tamamlanan Seans" value={stats.totalCompletedSessions} accent="bg-blue-600" />
        <AdminMetricCard icon={Mic} label="Ses Kaydı" value={stats.totalVoiceRecordings} accent="bg-orange-600" />
        <AdminMetricCard icon={Trophy} label="Ödül Talebi" value={stats.totalRewardsClaimed} accent="bg-amber-600" />
        <AdminMetricCard icon={MessageSquare} label="Topluluk Aktivitesi" value={stats.communityActivity} accent="bg-cyan-600" />
        <AdminMetricCard
          icon={DollarSign}
          label="Aylık Gelir (MRR)"
          value={`₺${stats.revenueOverview.mrr.toLocaleString('tr-TR')}`}
          sub={`B2B ₺${stats.revenueOverview.b2b} · B2C ₺${stats.revenueOverview.b2c}`}
          accent="bg-green-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 lg:col-span-2 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Kullanıcı Büyümesi (7 Gün)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.userGrowthTrend}>
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#6366F1" fill="url(#growthGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Rol Dağılımı</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.roleDistribution.filter((r) => r.count > 0)} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={70} label={({ role, count }) => `${role}: ${count}`}>
                {stats.roleDistribution.map((_, i) => <Cell key={i} fill={ROLE_COLORS[i % ROLE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-slate-900 mb-4">Seans Aktivitesi</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={stats.sessionTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="sessions" fill="#6366F1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
