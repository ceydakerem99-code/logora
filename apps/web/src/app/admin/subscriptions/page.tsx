'use client';

import { useEffect, useState } from 'react';
import { fetchSubscriptions, updateSubscription, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminMetricCard, StatusBadge, FilterPills } from '@/components/admin/AdminWidgets';
import { CreditCard, Building2, User } from 'lucide-react';

const TIER_LABELS: Record<string, string> = {
  therapist_license: 'Terapist Lisansı (B2B)',
  clinic: 'Klinik Abonelik (B2B)',
  adult_premium: 'Yetişkin Premium (B2C)',
  family_plan: 'Aile Planı (B2C)',
};

export default function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [adminId, setAdminId] = useState<string | null>(null);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    const data = await fetchSubscriptions();
    setSubs(filter === 'all' ? data : data.filter((s) => s.tier.includes(filter) || s.status === filter));
  };

  useEffect(() => { load(); }, [filter]);

  const b2b = subs.filter((s) => s.tier === 'therapist_license' || s.tier === 'clinic');
  const b2c = subs.filter((s) => s.tier === 'adult_premium' || s.tier === 'family_plan');
  const mrr = subs.filter((s) => s.status === 'active').reduce((s, x) => s + Number(x.price_monthly ?? 0), 0);

  const handleStatus = async (id: string, status: string) => {
    if (!adminId) return;
    await updateSubscription(adminId, id, status);
    load();
  };

  return (
    <div>
      <PageHeader title="Abonelik Yönetimi" description="B2B terapist lisansları ve B2C aile/yetişkin planları" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <AdminMetricCard icon={CreditCard} label="MRR" value={`₺${mrr.toLocaleString('tr-TR')}`} accent="bg-green-700" />
        <AdminMetricCard icon={Building2} label="B2B Abonelik" value={b2b.length} accent="bg-indigo-600" />
        <AdminMetricCard icon={User} label="B2C Abonelik" value={b2c.length} accent="bg-violet-600" />
      </div>

      <FilterPills
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'Tümü' },
          { value: 'therapist', label: 'B2B' },
          { value: 'adult', label: 'B2C' },
          { value: 'active', label: 'Aktif' },
          { value: 'cancelled', label: 'İptal' },
        ]}
      />

      <div className="space-y-2">
        {subs.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
            <div className="flex-1">
              <p className="font-semibold">{s.profiles?.full_name ?? '—'}</p>
              <p className="text-xs text-slate-500">{TIER_LABELS[s.tier] ?? s.tier} · ₺{s.price_monthly ?? 0}/ay</p>
            </div>
            <StatusBadge status={s.status} />
            {s.status === 'active' && (
              <button onClick={() => handleStatus(s.id, 'cancelled')} className="text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg">İptal</button>
            )}
            {s.status === 'cancelled' && (
              <button onClick={() => handleStatus(s.id, 'active')} className="text-xs font-semibold text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg">Yenile</button>
            )}
          </div>
        ))}
        {!subs.length && <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">Abonelik kaydı yok</div>}
      </div>
    </div>
  );
}
