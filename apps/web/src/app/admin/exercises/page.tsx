'use client';

import { useEffect, useState } from 'react';
import {
  fetchExercisesAdmin, approveCustomExercise, reviewAiExercise,
  generateAiExercises, requireAdmin,
} from '@/lib/admin';
import { generateAiExerciseContent } from '@logora/shared/admin';
import { PageHeader, FilterPills, StatusBadge } from '@/components/admin/AdminWidgets';
import { Sparkles, Check, X, Archive } from 'lucide-react';

type Tab = 'default' | 'custom' | 'ai';

export default function AdminExercisesPage() {
  const [tab, setTab] = useState<Tab>('default');
  const [data, setData] = useState<{ default: any[]; custom: any[]; ai: any[] }>({ default: [], custom: [], ai: [] });
  const [adminId, setAdminId] = useState<string | null>(null);
  const [aiForm, setAiForm] = useState({ type: 'phoneme' as const, phoneme: 'R', ageMin: 5, ageMax: 8, count: 3 });
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setData(await fetchExercisesAdmin());
  };

  useEffect(() => { load(); }, []);

  const handleApproveCustom = async (id: string, approved: boolean) => {
    if (!adminId) return;
    await approveCustomExercise(adminId, id, approved);
    load();
  };

  const handleReviewAi = async (id: string, status: 'approved' | 'rejected' | 'archived') => {
    if (!adminId) return;
    await reviewAiExercise(adminId, id, status);
    load();
  };

  const handleGenerate = async () => {
    if (!adminId) return;
    setGenerating(true);
    const items = generateAiExerciseContent(aiForm);
    await generateAiExercises(adminId, items.map((item) => ({
      ...item,
      exercise_type: item.exercise_type,
      phoneme_focus: aiForm.phoneme,
      generation_prompt: `type=${aiForm.type} phoneme=${aiForm.phoneme}`,
    })));
    setGenerating(false);
    setTab('ai');
    load();
  };

  return (
    <div>
      <PageHeader
        title="Egzersiz Yönetimi"
        description="Varsayılan kütüphane, terapist egzersizleri ve AI içerik incelemesi"
        action={
          <button onClick={handleGenerate} disabled={generating} className="btn-primary flex items-center gap-2 text-sm">
            <Sparkles size={16} /> {generating ? 'Üretiliyor...' : 'AI Egzersiz Üret'}
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm">
        <h4 className="font-semibold text-sm mb-3">AI İçerik Üretici</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <select value={aiForm.type} onChange={(e) => setAiForm({ ...aiForm, type: e.target.value as any })} className="input text-sm">
            <option value="phoneme">Fonem Odaklı</option>
            <option value="story">Hikaye Tabanlı</option>
            <option value="syllable">Hece Tekrarı</option>
            <option value="age_based">Yaş Grubuna Göre</option>
          </select>
          <input value={aiForm.phoneme} onChange={(e) => setAiForm({ ...aiForm, phoneme: e.target.value })} className="input text-sm" placeholder="Fonem (R, S...)" />
          <input type="number" value={aiForm.ageMin} onChange={(e) => setAiForm({ ...aiForm, ageMin: parseInt(e.target.value) })} className="input text-sm" placeholder="Min yaş" />
          <input type="number" value={aiForm.count} onChange={(e) => setAiForm({ ...aiForm, count: parseInt(e.target.value) })} className="input text-sm" placeholder="Adet" />
        </div>
        <p className="text-xs text-slate-400 mt-2">Tüm AI içerik admin onayı gerektirir.</p>
      </div>

      <FilterPills
        value={tab}
        onChange={(v) => setTab(v as Tab)}
        options={[
          { value: 'default', label: `Varsayılan (${data.default.length})` },
          { value: 'custom', label: `Terapist (${data.custom.length})` },
          { value: 'ai', label: `AI Bekleyen (${data.ai.filter((a) => a.status === 'pending').length})` },
        ]}
      />

      <div className="space-y-2">
        {tab === 'default' && data.default.map((ex) => (
          <div key={ex.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
            <div className="flex-1">
              <p className="font-semibold text-slate-900">{ex.title}</p>
              <p className="text-xs text-slate-500">{ex.disorders?.display_name} · {ex.type} · Sv.{ex.difficulty}</p>
            </div>
            <StatusBadge status={ex.is_active ? 'active' : 'suspended'} />
          </div>
        ))}

        {tab === 'custom' && data.custom.map((ex) => (
          <div key={ex.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
            <div className="flex-1">
              <p className="font-semibold text-slate-900">{ex.title}</p>
              <p className="text-xs text-slate-500">{ex.profiles?.full_name} · {ex.exercise_type}</p>
            </div>
            <StatusBadge status={ex.is_approved ? 'approved' : 'pending'} />
            {!ex.is_approved && adminId && (
              <div className="flex gap-1">
                <button onClick={() => handleApproveCustom(ex.id, true)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Check size={16} /></button>
                <button onClick={() => handleApproveCustom(ex.id, false)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><X size={16} /></button>
              </div>
            )}
          </div>
        ))}

        {tab === 'ai' && data.ai.map((ex) => (
          <div key={ex.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
            <div className="flex-1">
              <p className="font-semibold text-slate-900">{ex.title}</p>
              <p className="text-xs text-slate-500">{ex.exercise_type} · {ex.phoneme_focus ?? '—'} · Sv.{ex.difficulty}</p>
              <p className="text-xs text-slate-400 mt-1">{ex.description}</p>
            </div>
            <StatusBadge status={ex.status} />
            {ex.status === 'pending' && adminId && (
              <div className="flex gap-1">
                <button onClick={() => handleReviewAi(ex.id, 'approved')} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Onayla"><Check size={16} /></button>
                <button onClick={() => handleReviewAi(ex.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Reddet"><X size={16} /></button>
                <button onClick={() => handleReviewAi(ex.id, 'archived')} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg" title="Arşivle"><Archive size={16} /></button>
              </div>
            )}
          </div>
        ))}

        {((tab === 'default' && !data.default.length) || (tab === 'custom' && !data.custom.length) || (tab === 'ai' && !data.ai.length)) && (
          <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">Kayıt bulunamadı</div>
        )}
      </div>
    </div>
  );
}
