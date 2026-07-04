'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Calendar, CheckCircle2 } from 'lucide-react';

interface ScheduleRow {
  id: string;
  title: string;
  due_at: string;
  completed: boolean;
  schedule_type: string;
  notes: string | null;
  patient_id: string | null;
  child_id: string | null;
  patientLabel?: string;
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<ScheduleRow[]>([]);
  const [patients, setPatients] = useState<Array<{ id: string; label: string; childId?: string }>>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', patientTarget: '', dueAt: '', scheduleType: 'deadline', notes: '', patientType: 'child' as 'child' | 'adult' });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const [schedRes, linksRes] = await Promise.all([
      supabase.from('therapist_schedules').select('*').eq('therapist_id', session.user.id).order('due_at', { ascending: true }),
      supabase
        .from('therapist_patient_links')
        .select('patient_id, child_id, child_profiles(full_name), profiles!therapist_patient_links_patient_id_fkey(full_name)')
        .eq('therapist_id', session.user.id)
        .eq('status', 'active'),
    ]);

    const patientMap = new Map<string, string>();
    const patientList = (linksRes.data ?? []).map((l) => {
      const child = l.child_profiles as { full_name: string } | null;
      const parent = l.profiles as { full_name: string };
      const id = l.child_id ?? l.patient_id;
      const label = child?.full_name ?? parent.full_name;
      patientMap.set(id as string, label);
      return { id: id as string, label, childId: l.child_id as string | undefined };
    });
    setPatients(patientList);

    setSchedules(
      (schedRes.data ?? []).map((s) => ({
        ...s,
        patientLabel: patientMap.get(s.child_id ?? s.patient_id ?? '') ?? 'Danışan',
      })),
    );
  };

  const handleCreate = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !form.title.trim() || !form.dueAt) return;

    const target = patients.find((p) => p.id === form.patientTarget);
    await supabase.from('therapist_schedules').insert({
      therapist_id: session.user.id,
      title: form.title,
      due_at: new Date(form.dueAt).toISOString(),
      schedule_type: form.scheduleType,
      notes: form.notes || null,
      child_id: form.patientType === 'child' ? (target?.childId ?? form.patientTarget) : null,
      patient_id: form.patientType === 'adult' ? form.patientTarget : target?.childId ? null : form.patientTarget,
    });

    setShowModal(false);
    setForm({ title: '', patientTarget: '', dueAt: '', scheduleType: 'deadline', notes: '', patientType: 'child' });
    load();
  };

  const markComplete = async (id: string) => {
    await supabase.from('therapist_schedules').update({ completed: true, completed_at: new Date().toISOString() }).eq('id', id);
    load();
  };

  const upcoming = schedules.filter((s) => !s.completed);
  const completed = schedules.filter((s) => s.completed);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Terapi Takvimi</h1>
          <p className="text-sm text-gray-500">Terapi döngüleri, egzersiz son tarihleri ve haftalık görevler</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Görev Ekle
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Calendar size={18} className="text-primary" /> Yaklaşan</h3>
          <div className="space-y-2">
            {upcoming.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">Yaklaşan görev yok</p>
            ) : (
              upcoming.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{s.title}</p>
                    <p className="text-xs text-gray-500">{s.patientLabel} · {s.schedule_type}</p>
                    <p className="text-xs text-primary font-medium mt-0.5">
                      {new Date(s.due_at).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <button onClick={() => markComplete(s.id)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Tamamlandı">
                    <CheckCircle2 size={20} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Tamamlanan</h3>
          <div className="space-y-2">
            {completed.slice(0, 10).map((s) => (
              <div key={s.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl opacity-70">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="text-sm text-gray-700">{s.title}</p>
                  <p className="text-xs text-gray-400">{s.patientLabel}</p>
                </div>
              </div>
            ))}
            {completed.length === 0 && <p className="text-sm text-gray-400 py-6 text-center">Henüz tamamlanan görev yok</p>}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Yeni Görev</h3>
            <div className="space-y-3">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="Görev başlığı" />
              <select value={form.patientType} onChange={(e) => setForm({ ...form, patientType: e.target.value as 'child' | 'adult' })} className="input">
                <option value="child">Çocuk danışan</option>
                <option value="adult">Yetişkin danışan</option>
              </select>
              <select value={form.patientTarget} onChange={(e) => setForm({ ...form, patientTarget: e.target.value })} className="input">
                <option value="">Danışan seçin...</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
              <select value={form.scheduleType} onChange={(e) => setForm({ ...form, scheduleType: e.target.value })} className="input">
                <option value="deadline">Egzersiz son tarihi</option>
                <option value="cycle">Terapi döngüsü</option>
                <option value="weekly">Haftalık görev</option>
              </select>
              <input type="datetime-local" value={form.dueAt} onChange={(e) => setForm({ ...form, dueAt: e.target.value })} className="input" />
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input h-20 resize-none" placeholder="Notlar (opsiyonel)" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleCreate} className="btn-primary flex-1">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
