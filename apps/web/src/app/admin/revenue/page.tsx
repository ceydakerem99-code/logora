'use client';

import { useEffect, useState } from 'react';
import { fetchRevenueMetrics, computeDailyRevenueSnapshot, adminUpdatePlanPrice } from '@/lib/billing';
import { fetchSubscriptions, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminMetricCard } from '@/components/admin/AdminWidgets';
import { TrendingUp, Users, RefreshCw, DollarSign } from 'lucide-react';
import { PLAN_CATALOG } from '@logora/shared/billing';

export default function AdminRevenuePage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [subs, setSubs] = useState<any[]>([]);
  const [adminId, setAdminId] = useState<string | null>(null);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    await computeDailyRevenueSnapshot();
    const [m, s] = await Promise.all([fetchRevenueMetrics(), fetchSubscriptions()]);
    setMetrics(m);
    setSubs(s);
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader title="Gelir Analitiği" description="MRR, ARR, dönüşüm, churn ve LTV" />

      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <AdminMetricCard icon={DollarSign} label="MRR" value={`₺${metrics.mrr.toLocaleString('tr-TR')}`} accent="bg-emerald-600" />
          <AdminMetricCard icon={TrendingUp} label="ARR" value={`₺${metrics.arr.toLocaleString('tr-TR')}`} accent="bg-green-700" />
          <AdminMetricCard icon={Users} label="Aktif Abonelik" value={metrics.activeSubscriptions} accent="bg-violet-600" />
          <AdminMetricCard icon={RefreshCw} label="Churn" value={`%${metrics.churnRate}`} accent="bg-orange-600" />
          <AdminMetricCard icon={TrendingUp} label="Dönüşüm" value={`%${metrics.conversionRate}`} accent="bg-blue-600" />
          <AdminMetricCard icon={DollarSign} label="LTV (tahmini)" value={`₺${metrics.ltvEstimate.toLocaleString('tr-TR')}`} accent="bg-indigo-600" />
          <AdminMetricCard icon={Users} label="B2C" value={metrics.b2cCount} accent="bg-pink-600" />
          <AdminMetricCard icon={Users} label="B2B" value={metrics.b2bCount} accent="bg-slate-700" />
        </div>
      )}

      <h2 className="font-bold text-lg mb-4">Plan Fiyatları</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {Object.entries(PLAN_CATALOG).filter(([k]) => k !== 'free').map(([tier, plan]) => (
          <div key={tier} className="bg-white rounded-xl border p-4">
            <p className="font-semibold">{plan.name}</p>
            <p className="text-sm text-slate-500 mt-1">
              Aylık: ₺{plan.priceMonthly} · Yıllık: ₺{plan.priceYearly}
            </p>
            {adminId && (
              <button
                onClick={async () => {
                  const monthly = prompt('Yeni aylık fiyat (TRY):', String(plan.priceMonthly));
                  if (monthly) {
                    await adminUpdatePlanPrice(adminId, tier as any, Number(monthly), Number(monthly) * 10);
                    load();
                  }
                }}
                className="mt-3 text-xs font-semibold text-violet-600 hover:underline"
              >
                Fiyat güncelle
              </button>
            )}
          </div>
        ))}
      </div>

      <h2 className="font-bold text-lg mb-4">Son Abonelikler ({subs.length})</h2>
      <div className="space-y-2">
        {subs.slice(0, 10).map((s) => (
          <div key={s.id} className="bg-white rounded-lg border p-3 flex justify-between text-sm">
            <span>{s.profiles?.full_name ?? s.user_id?.slice(0, 8)}</span>
            <span className="text-slate-500">{s.tier} · {s.status}</span>
            <span className="font-semibold">₺{s.price_monthly ?? 0}/ay</span>
          </div>
        ))}
      </div>
    </div>
  );
}
