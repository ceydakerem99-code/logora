'use client';

import { useEffect, useState } from 'react';
import { fetchUserSubscription, fetchSubscriptionPlans, cancelUserSubscription } from '@/lib/billing';
import { supabase } from '@/lib/supabase';
import { PLAN_CATALOG, FEATURE_LABELS, formatPrice } from '@logora/shared/billing';
import { CreditCard, Shield, RefreshCw } from 'lucide-react';

export default function BillingPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setUserId(session.user.id);
      const [sub, planRows] = await Promise.all([
        fetchUserSubscription(session.user.id),
        fetchSubscriptionPlans(),
      ]);
      setSubscription(sub);
      setPlans(planRows);
      setLoading(false);
    })();
  }, []);

  const effectivePlan = subscription?.tier ?? 'free';
  const plan = PLAN_CATALOG[effectivePlan] ?? PLAN_CATALOG.free;

  const handleCancel = async () => {
    if (!userId || !subscription) return;
    await cancelUserSubscription(userId, subscription.id);
    setSubscription({ ...subscription, cancel_at_period_end: true });
  };

  if (loading) return <div className="p-8 text-slate-500">Yükleniyor...</div>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Abonelik & Faturalama</h1>
      <p className="text-slate-500 mb-8">Planınızı yönetin, avantajlarınızı görün</p>

      <div className="bg-violet-50 rounded-2xl p-6 mb-8 border border-violet-100">
        <div className="flex items-center gap-3 mb-2">
          <CreditCard className="text-violet-600" size={22} />
          <span className="text-sm font-semibold text-violet-600 uppercase">Mevcut Plan</span>
        </div>
        <p className="text-3xl font-bold text-slate-900">{plan.name}</p>
        {subscription?.status === 'trial' && subscription.trial_ends_at && (
          <p className="text-amber-600 font-semibold text-sm mt-2">
            Deneme bitiş: {new Date(subscription.trial_ends_at).toLocaleDateString('tr-TR')}
          </p>
        )}
        {subscription?.current_period_end && (
          <p className="text-slate-500 text-sm mt-2">
            Sonraki ödeme: {new Date(subscription.current_period_end).toLocaleDateString('tr-TR')}
          </p>
        )}
        {subscription?.cancel_at_period_end && (
          <p className="text-red-600 text-sm mt-2 font-semibold">Dönem sonunda iptal edilecek</p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
        <h2 className="font-bold text-slate-800 mb-4">Plan Avantajları</h2>
        <ul className="space-y-2">
          {(plan.features.length ? plan.features : []).map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-slate-700">
              <Shield size={16} className="text-emerald-500" />
              {FEATURE_LABELS[f]}
            </li>
          ))}
          {!plan.features.length && (
            <li className="text-sm text-slate-500">Ücretsiz plan — temel özellikler</li>
          )}
        </ul>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {plans.filter((p) => p.tier !== effectivePlan).map((p) => (
          <div key={p.tier} className="border border-slate-200 rounded-xl p-5">
            <p className="font-bold">{p.name}</p>
            <p className="text-2xl font-bold text-violet-600 mt-2">
              {formatPrice(Number(p.price_monthly), p.currency, 'monthly')}
            </p>
            <a
              href={`/billing/checkout?tier=${p.tier}&period=monthly`}
              className="mt-4 block text-center bg-violet-600 text-white font-semibold py-2.5 rounded-xl hover:bg-violet-700"
            >
              Yükselt
            </a>
          </div>
        ))}
      </div>

      {subscription && !subscription.cancel_at_period_end && (
        <button onClick={handleCancel} className="text-red-600 font-semibold text-sm hover:underline">
          Aboneliği iptal et
        </button>
      )}

      <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
        <RefreshCw size={16} />
        Satın alımları geri yükle — mobil uygulama ayarlarından
      </div>

      <div className="mt-6 bg-amber-50 rounded-xl p-4 text-sm text-amber-900">
        🪙 <strong>Coin politikası:</strong> Coinler yalnızca ilerleme ile kazanılır. Gerçek para ile coin satın alınamaz.
      </div>
    </div>
  );
}
