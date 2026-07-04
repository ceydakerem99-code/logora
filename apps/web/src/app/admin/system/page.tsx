'use client';

import { useEffect, useState } from 'react';
import { fetchSystemHealth, fetchAuditLog, type SystemHealth } from '@/lib/admin';
import { PageHeader, AdminMetricCard, StatusBadge } from '@/components/admin/AdminWidgets';
import { Activity, Server, Mic, HardDrive, AlertTriangle, Zap } from 'lucide-react';

export default function AdminSystemPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [auditLog, setAuditLog] = useState<any[]>([]);

  useEffect(() => {
    fetchSystemHealth().then(setHealth);
    fetchAuditLog(30).then(setAuditLog);
  }, []);

  if (!health) return <div className="text-center py-32 text-slate-400">Sistem durumu yükleniyor...</div>;

  return (
    <div>
      <PageHeader
        title="Sistem Sağlığı"
        description="Sunucu durumu, API kullanımı, depolama yükü ve hata logları"
        action={<StatusBadge status={health.status} />}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 mb-8">
        <AdminMetricCard icon={Server} label="API İstekleri (24s)" value={health.apiRequests24h.toLocaleString('tr-TR')} accent="bg-indigo-600" />
        <AdminMetricCard icon={Mic} label="Konuşma Analizi (24s)" value={health.speechAnalysis24h.toLocaleString('tr-TR')} accent="bg-violet-600" />
        <AdminMetricCard icon={Zap} label="Aktif Seans" value={health.activeSessions} accent="bg-emerald-600" />
        <AdminMetricCard icon={HardDrive} label="Depolama" value={`${health.storageGb} GB`} accent="bg-slate-700" sub={`${health.voiceRecordCount} ses kaydı`} />
        <AdminMetricCard icon={AlertTriangle} label="Hatalar (24s)" value={health.errorCount24h} accent={health.errorCount24h > 10 ? 'bg-red-600' : 'bg-amber-500'} />
        <AdminMetricCard icon={Activity} label="Durum" value={health.status === 'healthy' ? 'Normal' : 'Uyarı'} accent="bg-teal-600" />
      </div>

      <h3 className="font-bold text-slate-900 mb-3">Admin Audit Log</h3>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left py-3 px-4 text-[10px] font-bold text-slate-500 uppercase">Admin</th>
              <th className="text-left py-3 px-4 text-[10px] font-bold text-slate-500 uppercase">İşlem</th>
              <th className="text-left py-3 px-4 text-[10px] font-bold text-slate-500 uppercase">Varlık</th>
              <th className="text-left py-3 px-4 text-[10px] font-bold text-slate-500 uppercase">Tarih</th>
            </tr>
          </thead>
          <tbody>
            {auditLog.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-slate-400">Henüz audit kaydı yok</td></tr>
            ) : (
              auditLog.map((log) => (
                <tr key={log.id} className="border-b border-slate-50">
                  <td className="py-3 px-4">{(log.profiles as any)?.full_name ?? '—'}</td>
                  <td className="py-3 px-4 font-mono text-xs">{log.action}</td>
                  <td className="py-3 px-4 text-slate-500">{log.entity_type ?? '—'}</td>
                  <td className="py-3 px-4 text-slate-400 text-xs">{new Date(log.created_at).toLocaleString('tr-TR')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
