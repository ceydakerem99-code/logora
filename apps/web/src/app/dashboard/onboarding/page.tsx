'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { saveTherapistProfile } from '@/lib/therapist';
import { Save, Stethoscope } from 'lucide-react';

export default function TherapistOnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: '',
    specialization: '',
    license_number: '',
    clinic_name: '',
    years_experience: 1,
    bio: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/');
        return;
      }
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', session.user.id).single();
      if (profile?.full_name) setForm((f) => ({ ...f, full_name: profile.full_name }));
    })();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await saveTherapistProfile(session.user.id, form);
    await supabase.from('profiles').update({ onboarding_completed: true }).eq('id', session.user.id);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
            <Stethoscope size={32} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Terapist Profilinizi Oluşturun</h1>
          <p className="text-sm text-gray-500 mt-2">Logora klinik yönetim sistemine hoş geldiniz. Profesyonel bilgilerinizi tamamlayın.</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Ad Soyad *</label>
            <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Uzmanlık Alanı *</label>
            <input required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="input" placeholder="Ör: Çocuk ve Yetişkin Artikülasyon" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Lisans No *</label>
              <input required value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deneyim (yıl)</label>
              <input type="number" min={0} max={50} value={form.years_experience} onChange={(e) => setForm({ ...form, years_experience: parseInt(e.target.value) || 0 })} className="input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Klinik / Kurum Adı</label>
            <input value={form.clinic_name} onChange={(e) => setForm({ ...form, clinic_name: e.target.value })} className="input" placeholder="Ör: Logora Konuşma Merkezi" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Biyografi</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input h-24 resize-none" placeholder="Kısa profesyonel tanıtım..." />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2">
            <Save size={18} />
            {saving ? 'Kaydediliyor...' : 'Profili Tamamla ve Panele Git'}
          </button>
        </form>
      </div>
    </div>
  );
}
