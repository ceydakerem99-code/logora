'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { fetchDashboardStats, markAlertRead } from '@/lib/therapist';
import { SeverityBadge } from '@/components/therapist/ClinicalWidgets';
import type { TherapistAlert } from '@logora/shared/analytics';
import { AlertTriangle, Check } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<TherapistAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const stats = await fetchDashboardStats(session.user.id);
    setAlerts(stats.recentAlerts.concat(
      (await supabase.from('therapist_alerts').select('*').eq('therapist_id', session.user.id).order('created_at', { ascending: false }).limit(50)).data?.map((a) => ({
        id: a.id,
        therapistId: a.therapist_id,
        childId: a.child_id,
        patientId: a.patient_id,
        alertType: a.alert_type,
        severity: a.severity,
        title: a.title,
        message: a.message,
        read: a.read,
        createdAt: a.created_at,
      })) ?? [],
    ).filter((a, i, arr) => arr.findIndex((x) => x.id === a.id) === i));
    setLoading(false);
  };

  const handleMarkRead = async (id: string) => {
    await markAlertRead(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const unread = alerts.filter((a) => !a.read);
  const read = alerts.filter((a) => a.read);

  if (loading) return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <AlertTriangle size={22} className="text-amber-500" />
          Klinik Uyarılar
        </h1>
        <p className="text-sm text-gray-500 mt-1">Kaçırılan seanslar, düşük tutarlılık, gerileme ve tekrarlayan düşük skorlar</p>
      </div>

      {unread.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Okunmamış ({unread.length})</h3>
          <div className="space-y-2">
            {unread.map((a) => (
              <div key={a.id} className="card flex items-start gap-4 border-l-4 border-l-amber-400">
                <SeverityBadge severity={a.severity} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{a.title}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{a.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(a.createdAt).toLocaleString('tr-TR')}</p>
                  {a.childId && (
                    <Link href={`/dashboard/patients/${a.childId}`} className="text-xs text-primary font-medium mt-2 inline-block hover:underline">
                      Danışan profiline git →
                    </Link>
                  )}
                </div>
                <button onClick={() => handleMarkRead(a.id)} className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg shrink-0" title="Okundu işaretle">
                  <Check size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Geçmiş</h3>
        {read.length === 0 && unread.length === 0 ? (
          <div className="card text-center py-16 text-gray-400">Aktif uyarı yok. Tüm danışanlar stabil görünüyor.</div>
        ) : (
          <div className="space-y-2">
            {read.map((a) => (
              <div key={a.id} className="card flex items-start gap-4 opacity-60">
                <SeverityBadge severity={a.severity} />
                <div>
                  <p className="font-medium text-gray-800 text-sm">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
