'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchTherapyPlans, createTherapyPlanWithItems, type TherapyPlanFull } from '@/lib/therapist';
import { getDisorderLabel } from '@logora/shared/analytics';
import { Plus, Layers, Trash2 } from 'lucide-react';

const EXERCISE_TYPES = [
  { value: 'letter_repetition', label: 'Harf' },
  { value: 'syllable_repetition', label: 'Hece' },
  { value: 'word_repetition', label: 'Kelime' },
  { value: 'sentence_repetition', label: 'Cümle' },
  { value: 'story_reading', label: 'Hikaye' },
  { value: 'breathing', label: 'Nefes' },
  { value: 'pacing', label: 'Tempo' },
  { value: 'rhythm_speaking', label: 'Akıcılık' },
];

export default function PlansPage() {
  const [plans, setPlans] = useState<TherapyPlanFull[]>([]);
  const [patients, setPatients] = useState<Array<{ id: string; label: string; childId?: string }>>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    patientTarget: '',
    sessionCount: 12,
    durationWeeks: 6,
    difficulty: 2,
    phonemeFocus: '',
    disorderFocus: 'articulation',
    patientType: 'child' as 'child' | 'adult',
    items: [{ title: '', exercise_type: 'word_repetition', difficulty: 2, phoneme_focus: '', repeat_count: 3 }],
  });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const [planList, linksRes] = await Promise.all([
      fetchTherapyPlans(session.user.id),
      supabase
        .from('therapist_patient_links')
        .select('patient_id, child_id, child_profiles(full_name), profiles!therapist_patient_links_patient_id_fkey(full_name)')
        .eq('therapist_id', session.user.id)
        .eq('status', 'active'),
    ]);

    setPlans(planList);
    setPatients(
      (linksRes.data ?? []).map((l) => {
        const child = l.child_profiles as { full_name: string } | null;
        const parent = l.profiles as { full_name: string };
        const id = l.child_id ?? l.patient_id;
        return {
          id: id as string,
          label: child?.full_name ?? parent.full_name,
          childId: l.child_id as string | undefined,
        };
      }),
    );
  };

  const handleCreate = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !form.title.trim()) return;

    const target = patients.find((p) => p.id === form.patientTarget);
    await createTherapyPlanWithItems({
      therapistId: session.user.id,
      title: form.title,
      description: form.description,
      childId: form.patientType === 'child' ? target?.childId ?? form.patientTarget : undefined,
      patientId: form.patientType === 'adult' ? form.patientTarget : target?.childId ? undefined : form.patientTarget,
      sessionCount: form.sessionCount,
      durationWeeks: form.durationWeeks,
      difficulty: form.difficulty,
      phonemeFocus: form.phonemeFocus,
      items: form.items.filter((i) => i.title.trim()),
    });

    setShowModal(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Terapi Planları</h1>
          <p className="text-sm text-gray-500">Özel plan oluşturun, egzersiz dizisi ve fonem odağı belirleyin</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Yeni Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="card">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <Layers size={18} className="text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{plan.title}</h4>
                <p className="text-xs text-gray-400">{plan.description}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${plan.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {plan.is_active ? 'Aktif' : 'Tamamlandı'}
              </span>
            </div>
            <div className="text-xs text-gray-500 mb-3">
              {plan.start_date && <span>{plan.start_date}</span>}
              {plan.end_date && <span> → {plan.end_date}</span>}
            </div>
            <div className="space-y-1">
              {plan.items.slice(0, 4).map((item, i) => (
                <div key={i} className="text-sm flex justify-between py-1 border-b border-gray-50 last:border-0">
                  <span className="text-gray-700">{item.title}</span>
                  <span className="text-gray-400 text-xs">Sv.{item.difficulty}</span>
                </div>
              ))}
              {plan.items.length > 4 && <p className="text-xs text-gray-400">+{plan.items.length - 4} egzersiz daha</p>}
            </div>
          </div>
        ))}
        {plans.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-400 card">Henüz terapi planı yok. İlk planınızı oluşturun.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Terapi Planı Oluştur</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Plan Başlığı</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="Ör: R Sesi 6 Haftalık Program" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Danışan Tipi</label>
                <select value={form.patientType} onChange={(e) => setForm({ ...form, patientType: e.target.value as 'child' | 'adult' })} className="input">
                  <option value="child">Çocuk</option>
                  <option value="adult">Yetişkin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Danışan</label>
                <select value={form.patientTarget} onChange={(e) => setForm({ ...form, patientTarget: e.target.value })} className="input">
                  <option value="">Seçin...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seans Sayısı</label>
                <input type="number" min={1} value={form.sessionCount} onChange={(e) => setForm({ ...form, sessionCount: parseInt(e.target.value) || 1 })} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Süre (hafta)</label>
                <input type="number" min={1} value={form.durationWeeks} onChange={(e) => setForm({ ...form, durationWeeks: parseInt(e.target.value) || 1 })} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zorluk (1-5)</label>
                <input type="number" min={1} max={5} value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: parseInt(e.target.value) || 2 })} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fonem Odağı</label>
                <input value={form.phonemeFocus} onChange={(e) => setForm({ ...form, phonemeFocus: e.target.value })} className="input" placeholder="Ör: R, S" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bozukluk Odağı</label>
                <select value={form.disorderFocus} onChange={(e) => setForm({ ...form, disorderFocus: e.target.value })} className="input">
                  {(['articulation', 'stuttering', 'phonological', 'apraxia', 'aphasia'] as const).map((d) => (
                    <option key={d} value={d}>{getDisorderLabel(d)}</option>
                  ))}
                </select>
              </div>
            </div>

            <h4 className="font-semibold text-gray-900 mb-2">Plan Egzersizleri</h4>
            {form.items.map((item, idx) => (
              <div key={idx} className="flex gap-2 mb-2 items-start">
                <input value={item.title} onChange={(e) => {
                  const items = [...form.items];
                  items[idx] = { ...items[idx], title: e.target.value };
                  setForm({ ...form, items });
                }} className="input flex-1" placeholder="Egzersiz adı" />
                <select value={item.exercise_type} onChange={(e) => {
                  const items = [...form.items];
                  items[idx] = { ...items[idx], exercise_type: e.target.value };
                  setForm({ ...form, items });
                }} className="input w-32">
                  {EXERCISE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <button onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })} className="p-3 text-red-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            <button onClick={() => setForm({ ...form, items: [...form.items, { title: '', exercise_type: 'word_repetition', difficulty: form.difficulty, phoneme_focus: form.phonemeFocus, repeat_count: 3 }] })} className="text-sm text-primary font-medium mb-4">
              + Egzersiz Ekle
            </button>

            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleCreate} className="btn-primary flex-1">Planı Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
