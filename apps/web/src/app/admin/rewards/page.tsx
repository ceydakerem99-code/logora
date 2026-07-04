'use client';

import { useEffect, useState } from 'react';
import { fetchRewardEconomy, updateEconomyConfig, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminMetricCard } from '@/components/admin/AdminWidgets';
import { Coins, Trophy, Save } from 'lucide-react';

export default function AdminRewardsPage() {
  const [config, setConfig] = useState<Record<string, Record<string, number>>>({});
  const [achievements, setAchievements] = useState<any[]>([]);
  const [totalRedemptions, setTotalRedemptions] = useState(0);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const id = await requireAdmin();
      setAdminId(id);
      const data = await fetchRewardEconomy();
      const map: Record<string, Record<string, number>> = {};
      for (const c of data.config) map[c.key] = c.value as Record<string, number>;
      setConfig(map);
      setAchievements(data.achievements);
      setTotalRedemptions(data.totalRedemptions);
    })();
  }, []);

  const handleSave = async (key: string) => {
    if (!adminId) return;
    setSaving(true);
    await updateEconomyConfig(adminId, key, config[key]);
    setSaving(false);
  };

  return (
    <div>
      <PageHeader title="Ödül Ekonomisi" description="Coin oranları, fiyatlandırma, nadirlik ve global dengeleme" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <AdminMetricCard icon={Coins} label="Coin Oranları" value={Object.keys(config.coin_rates ?? {}).length} accent="bg-amber-600" sub="Aktif kural seti" />
        <AdminMetricCard icon={Trophy} label="Başarımlar" value={achievements.length} accent="bg-violet-600" />
        <AdminMetricCard icon={Coins} label="Toplam Kullanım" value={totalRedemptions} accent="bg-emerald-600" sub="Ödül talepleri" />
      </div>

      {['coin_rates', 'pricing_tiers'].map((key) => (
        <div key={key} className="bg-white rounded-xl border border-slate-200 p-5 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">{key === 'coin_rates' ? 'Coin Kazanım Oranları' : 'Nadirlik Fiyatlandırması'}</h3>
            <button onClick={() => handleSave(key)} disabled={saving} className="btn-primary text-sm flex items-center gap-1">
              <Save size={14} /> Kaydet
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(config[key] ?? {}).map(([k, v]) => (
              <div key={k}>
                <label className="text-xs font-medium text-slate-500 capitalize">{k.replace(/_/g, ' ')}</label>
                <input
                  type="number"
                  value={v}
                  onChange={(e) => setConfig({ ...config, [key]: { ...config[key], [k]: parseInt(e.target.value) || 0 } })}
                  className="input mt-1"
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <h3 className="font-bold text-slate-900 mb-3">Başarımlar</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {achievements.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <p className="font-semibold">{a.title}</p>
            <p className="text-xs text-slate-500">{a.description}</p>
            <p className="text-sm font-bold text-amber-600 mt-1">+{a.coin_reward} coin</p>
          </div>
        ))}
      </div>
    </div>
  );
}
