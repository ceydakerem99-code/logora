'use client';

import { useEffect, useState } from 'react';
import { fetchVoiceStorageStats, runVoiceCleanup, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminMetricCard } from '@/components/admin/AdminWidgets';
import { HardDrive, Mic, Trash2 } from 'lucide-react';

export default function AdminVoiceStoragePage() {
  const [stats, setStats] = useState<{ recordCount: number; storageGb: number; cleanupLogs: any[] } | null>(null);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [olderThanDays, setOlderThanDays] = useState(90);
  const [cleaning, setCleaning] = useState(false);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setStats(await fetchVoiceStorageStats());
  };

  useEffect(() => { load(); }, []);

  const handleCleanup = async () => {
    if (!adminId || !confirm(`${olderThanDays} günden eski kayıtları silmek istediğinize emin misiniz?`)) return;
    setCleaning(true);
    await runVoiceCleanup(adminId, olderThanDays);
    setCleaning(false);
    load();
  };

  if (!stats) return <div className="text-center py-32 text-slate-400">Yükleniyor...</div>;

  return (
    <div>
      <PageHeader title="Ses Depolama Yönetimi" description="Depolama kullanımı, arşiv boyutları ve temizlik işlemleri" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <AdminMetricCard icon={Mic} label="Toplam Kayıt" value={stats.recordCount.toLocaleString('tr-TR')} accent="bg-orange-600" />
        <AdminMetricCard icon={HardDrive} label="Tahmini Depolama" value={`${stats.storageGb} GB`} accent="bg-slate-700" sub="~512KB/kayıt" />
        <AdminMetricCard icon={Trash2} label="Temizlik İşlemi" value={stats.cleanupLogs.length} accent="bg-red-600" sub="Geçmiş log" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 shadow-sm">
        <h3 className="font-bold text-slate-900 mb-4">Arşiv Temizliği</h3>
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Şu kadar günden eski</label>
            <input type="number" value={olderThanDays} onChange={(e) => setOlderThanDays(parseInt(e.target.value) || 90)} className="input w-32" min={30} />
          </div>
          <button onClick={handleCleanup} disabled={cleaning} className="btn-primary flex items-center gap-2">
            <Trash2 size={16} /> {cleaning ? 'Temizleniyor...' : 'Temizliği Başlat'}
          </button>
        </div>
      </div>

      <h3 className="font-bold text-slate-900 mb-3">Temizlik Logları</h3>
      <div className="space-y-2">
        {stats.cleanupLogs.map((log) => (
          <div key={log.id} className="bg-white rounded-xl border border-slate-200 p-4 text-sm shadow-sm">
            <p className="font-medium">{log.records_removed} kayıt silindi · {(log.bytes_freed / 1e6).toFixed(1)} MB</p>
            <p className="text-xs text-slate-400 mt-1">{log.criteria} · {new Date(log.created_at).toLocaleString('tr-TR')}</p>
          </div>
        ))}
        {!stats.cleanupLogs.length && <div className="text-center py-8 text-slate-400 bg-white rounded-xl border border-slate-200">Henüz temizlik yapılmadı</div>}
      </div>
    </div>
  );
}
