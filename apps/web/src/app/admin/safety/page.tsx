'use client';

import { useEffect, useState } from 'react';
import { fetchModerationQueue, resolveFlag, requireAdmin, type ContentFlagRow } from '@/lib/admin';
import { PageHeader, StatusBadge } from '@/components/admin/AdminWidgets';
import { Shield, CheckCircle, XCircle } from 'lucide-react';

export default function AdminSafetyPage() {
  const [flags, setFlags] = useState<ContentFlagRow[]>([]);
  const [adminId, setAdminId] = useState<string | null>(null);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setFlags(await fetchModerationQueue());
  };

  useEffect(() => { load(); }, []);

  const handleResolve = async (flagId: string, action: string) => {
    if (!adminId) return;
    await resolveFlag(adminId, flagId, action);
    load();
  };

  return (
    <div>
      <PageHeader title="İçerik Güvenliği" description="Kötüye kullanım, spam ve şüpheli aktivite inceleme kuyruğu" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Bekleyen Rapor', value: flags.length, icon: Shield, color: 'bg-red-600' },
          { label: 'Spam Tespiti', value: flags.filter((f) => f.reason.includes('spam')).length, icon: Shield, color: 'bg-amber-600' },
          { label: 'Kötüye Kullanım', value: flags.filter((f) => f.reason.includes('abuse')).length, icon: Shield, color: 'bg-orange-600' },
        ].map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
            <div className={`w-10 h-10 rounded-lg ${m.color} flex items-center justify-center`}><m.icon size={18} className="text-white" /></div>
            <div><p className="text-xs text-slate-500 font-bold uppercase">{m.label}</p><p className="text-xl font-bold">{m.value}</p></div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {flags.map((flag) => (
          <div key={flag.id} className="bg-white rounded-xl border border-red-100 p-4 shadow-sm border-l-4 border-l-red-400">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status="pending" />
                  <span className="text-xs font-bold uppercase text-slate-500">{flag.target_type}</span>
                </div>
                <p className="font-semibold text-slate-900">{flag.reason}</p>
                {flag.details && <p className="text-sm text-slate-600 mt-1">{flag.details}</p>}
                <p className="text-xs text-slate-400 mt-2">Raporlayan: {flag.reporterName} · {new Date(flag.created_at).toLocaleString('tr-TR')}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => handleResolve(flag.id, 'content_removed')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="İçeriği kaldır"><XCircle size={18} /></button>
                <button onClick={() => handleResolve(flag.id, 'dismissed')} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Reddet"><CheckCircle size={18} /></button>
              </div>
            </div>
          </div>
        ))}
        {!flags.length && (
          <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">
            Bekleyen rapor yok — platform güvenli görünüyor
          </div>
        )}
      </div>
    </div>
  );
}
