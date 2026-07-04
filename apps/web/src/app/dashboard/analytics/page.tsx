'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  buildChildAnalytics,
  buildPatientListItem,
  computeAlerts,
  type PatientListItem,
  type TherapySessionRow,
  type VoiceRecordItem,
} from '@logora/shared/analytics';
import type { DisorderType } from '@logora/shared/types/database';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Target, AlertTriangle } from 'lucide-react';

const CHART_COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

function MetricCard({ icon: Icon, label, value, subtext, color }: {
  icon: typeof TrendingUp; label: string; value: string; subtext: string; color: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{subtext}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [alerts, setAlerts] = useState<Array<{ title: string; message: string; severity: string }>>([]);
  const [scoreTrend, setScoreTrend] = useState<{ label: string; score: number }[]>([]);
  const [sessionTrend, setSessionTrend] = useState<{ day: string; sessions: number }[]>([]);
  const [disorderData, setDisorderData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: links } = await supabase
      .from('therapist_patient_links')
      .select(`id, patient_id, child_id, child_profiles(full_name, age), profiles!therapist_patient_links_patient_id_fkey(full_name)`)
      .eq('therapist_id', session.user.id)
      .eq('status', 'active');

    if (!links?.length) {
      setLoading(false);
      return;
    }

    const patientItems: PatientListItem[] = [];
    const allAlerts: Array<{ title: string; message: string; severity: string }> = [];
    const disorderCounts = new Map<string, number>();
    const dailySessions = new Map<string, number>();

    for (const link of links as Array<Record<string, unknown>>) {
      const child = link.child_profiles as { full_name: string; age: number } | null;
      const parent = link.profiles as { full_name: string };
      const childId = link.child_id as string;
      if (!childId) continue;

      const { data: sessions } = await supabase
        .from('child_therapy_sessions')
        .select('*')
        .eq('child_id', childId)
        .order('created_at', { ascending: true });

      const { data: snapshot } = await supabase
        .from('child_analytics_snapshots')
        .select('*')
        .eq('child_id', childId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const sessionRows = (sessions ?? []) as TherapySessionRow[];
      const disorder = (snapshot?.disorder as DisorderType) ?? 'articulation';

      patientItems.push(
        buildPatientListItem({
          linkId: link.id as string,
          patientId: link.patient_id as string,
          childId,
          childName: child?.full_name ?? parent.full_name,
          parentName: parent.full_name,
          age: child?.age ?? 7,
          disorder,
          sessions: sessionRows,
          snapshot: snapshot ?? undefined,
        }),
      );

      disorderCounts.set(disorder, (disorderCounts.get(disorder) ?? 0) + 1);

      for (const s of sessionRows) {
        const day = new Date(s.created_at).toLocaleDateString('tr-TR', { weekday: 'short' });
        dailySessions.set(day, (dailySessions.get(day) ?? 0) + 1);
      }

      const childAlerts = computeAlerts({
        therapistId: session.user.id,
        childId,
        patientId: link.patient_id as string,
        childName: child?.full_name ?? 'Danışan',
        sessions: sessionRows,
      });
      allAlerts.push(...childAlerts.map((a) => ({ title: a.title, message: a.message, severity: a.severity })));
    }

    setPatients(patientItems);
    setAlerts(allAlerts.slice(0, 5));
    setScoreTrend(patientItems.map((p) => ({ label: p.childName.slice(0, 8), score: p.overallScore })));
    setSessionTrend(Array.from(dailySessions.entries()).map(([day, sessions]) => ({ day, sessions })));
    setDisorderData(
      Array.from(disorderCounts.entries()).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      })),
    );
    setLoading(false);
  };

  const avgScore = patients.length
    ? Math.round(patients.reduce((s, p) => s + p.overallScore, 0) / patients.length)
    : 0;
  const totalSessions = patients.reduce((s, p) => s + p.sessionsThisWeek, 0);
  const activePatients = patients.filter((p) => p.streakStatus === 'active').length;

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Analitik veriler yükleniyor...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Klinik Analitik Panel</h2>
        <p className="text-gray-500 text-sm">Tüm danışanlar · Gerçek zamanlı terapi verileri</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard icon={TrendingUp} label="Ortalama Skor" value={`%${avgScore}`} subtext={`${patients.length} danışan`} color="bg-primary" />
        <MetricCard icon={Users} label="Aktif Danışan" value={String(activePatients)} subtext="3+ gün seri" color="bg-blue-500" />
        <MetricCard icon={Target} label="Haftalık Seans" value={String(totalSessions)} subtext="Tüm danışanlar" color="bg-green-500" />
        <MetricCard icon={AlertTriangle} label="Aktif Uyarı" value={String(alerts.length)} subtext="Dikkat gerektiren" color="bg-orange-500" />
      </div>

      {alerts.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-bold text-gray-900 mb-4">Uyarılar</h3>
          <div className="space-y-2">
            {alerts.map((a, i) => (
              <div key={i} className={`p-3 rounded-xl border ${a.severity === 'critical' ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'}`}>
                <p className="font-semibold text-sm text-gray-900">{a.title}</p>
                <p className="text-xs text-gray-600 mt-0.5">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Danışan Performans Dağılımı</h3>
          {scoreTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={scoreTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="label" stroke="#9CA3AF" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                <Line type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-12">Henüz seans verisi yok</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Bozukluk Dağılımı</h3>
          {disorderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={disorderData} cx="50%" cy="50%" outerRadius={100} innerRadius={60} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {disorderData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-12">Veri yok</p>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="font-bold text-gray-900 mb-4">Seans Aktivitesi</h3>
        {sessionTrend.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sessionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 12 }} />
              <Bar dataKey="sessions" fill="#7C3AED" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400 text-center py-12">Henüz seans kaydı yok</p>
        )}
      </div>
    </div>
  );
}
