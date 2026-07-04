'use client';

import { useEffect, useState } from 'react';
import { fetchSponsorsAdmin, createSponsor, createCampaign, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminMetricCard, StatusBadge } from '@/components/admin/AdminWidgets';
import { Gift, Package, TrendingUp, Plus } from 'lucide-react';

export default function AdminSponsorsPage() {
  const [data, setData] = useState<{ sponsors: any[]; campaigns: any[]; rewards: any[] }>({ sponsors: [], campaigns: [], rewards: [] });
  const [adminId, setAdminId] = useState<string | null>(null);
  const [showSponsor, setShowSponsor] = useState(false);
  const [showCampaign, setShowCampaign] = useState(false);
  const [sponsorForm, setSponsorForm] = useState({ name: '', description: '', contact_email: '' });
  const [campaignForm, setCampaignForm] = useState({ sponsor_id: '', title: '', campaign_type: 'reward', coin_cost: 100, stock: 50 });

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setData(await fetchSponsorsAdmin());
  };

  useEffect(() => { load(); }, []);

  const totalRedemptions = data.campaigns.reduce((s, c) => s + (c.redemptions_count ?? 0), 0);

  return (
    <div>
      <PageHeader
        title="Sponsor Yönetimi"
        description="Sponsor profilleri, kampanyalar ve ödül performansı"
        action={
          <div className="flex gap-2">
            <button onClick={() => setShowSponsor(true)} className="btn-primary text-sm flex items-center gap-1"><Plus size={14} /> Sponsor</button>
            <button onClick={() => setShowCampaign(true)} className="btn-secondary text-sm flex items-center gap-1"><Plus size={14} /> Kampanya</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <AdminMetricCard icon={Gift} label="Sponsor" value={data.sponsors.length} accent="bg-violet-600" />
        <AdminMetricCard icon={Package} label="Aktif Kampanya" value={data.campaigns.filter((c) => c.is_active).length} accent="bg-indigo-600" />
        <AdminMetricCard icon={TrendingUp} label="Toplam Kullanım" value={totalRedemptions} accent="bg-emerald-600" />
      </div>

      <h3 className="font-bold text-slate-900 mb-3">Sponsorlar</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
        {data.sponsors.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{s.name}</p>
              <StatusBadge status={s.is_active ? 'active' : 'suspended'} />
            </div>
            <p className="text-sm text-slate-500 mt-1">{s.description ?? '—'}</p>
            <p className="text-xs text-slate-400 mt-1">{s.contact_email}</p>
          </div>
        ))}
      </div>

      <h3 className="font-bold text-slate-900 mb-3">Kampanyalar</h3>
      <div className="space-y-2">
        {data.campaigns.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
            <div className="flex-1">
              <p className="font-semibold">{c.title}</p>
              <p className="text-xs text-slate-500">{c.sponsors?.name} · {c.campaign_type} · {c.coin_cost} coin</p>
            </div>
            <div className="text-right text-sm">
              <p className="font-bold text-slate-900">Stok: {c.stock}</p>
              <p className="text-xs text-emerald-600">{c.redemptions_count ?? 0} kullanım</p>
            </div>
          </div>
        ))}
      </div>

      {showSponsor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowSponsor(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold mb-4">Yeni Sponsor</h3>
            <div className="space-y-3">
              <input value={sponsorForm.name} onChange={(e) => setSponsorForm({ ...sponsorForm, name: e.target.value })} className="input" placeholder="Sponsor adı" />
              <input value={sponsorForm.contact_email} onChange={(e) => setSponsorForm({ ...sponsorForm, contact_email: e.target.value })} className="input" placeholder="E-posta" />
              <textarea value={sponsorForm.description} onChange={(e) => setSponsorForm({ ...sponsorForm, description: e.target.value })} className="input h-20 resize-none" placeholder="Açıklama" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowSponsor(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={async () => { if (adminId) { await createSponsor(adminId, sponsorForm); setShowSponsor(false); load(); } }} className="btn-primary flex-1">Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {showCampaign && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowCampaign(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold mb-4">Yeni Kampanya</h3>
            <div className="space-y-3">
              <select value={campaignForm.sponsor_id} onChange={(e) => setCampaignForm({ ...campaignForm, sponsor_id: e.target.value })} className="input">
                <option value="">Sponsor seçin...</option>
                {data.sponsors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input value={campaignForm.title} onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })} className="input" placeholder="Kampanya başlığı" />
              <select value={campaignForm.campaign_type} onChange={(e) => setCampaignForm({ ...campaignForm, campaign_type: e.target.value })} className="input">
                <option value="reward">Ödül</option>
                <option value="toy">Oyuncak</option>
                <option value="coloring_book">Boyama Kitabı</option>
                <option value="limited_offer">Sınırlı Teklif</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={campaignForm.coin_cost} onChange={(e) => setCampaignForm({ ...campaignForm, coin_cost: parseInt(e.target.value) })} className="input" placeholder="Coin maliyeti" />
                <input type="number" value={campaignForm.stock} onChange={(e) => setCampaignForm({ ...campaignForm, stock: parseInt(e.target.value) })} className="input" placeholder="Stok" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowCampaign(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={async () => { if (adminId && campaignForm.sponsor_id) { await createCampaign(adminId, campaignForm); setShowCampaign(false); load(); } }} className="btn-primary flex-1">Oluştur</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
