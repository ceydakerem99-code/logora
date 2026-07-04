'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { saveTherapistProfile } from '@/lib/therapist';
import { Save, Shield, Bell, Globe, User, Building2 } from 'lucide-react';

export default function SettingsPage() {
  const [profile, setProfile] = useState<{ email?: string } | null>(null);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [yearsExperience, setYearsExperience] = useState(0);
  const [language, setLanguage] = useState('tr');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: prof } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
    const { data: therapist } = await supabase.from('therapists').select('*').eq('id', session.user.id).single();

    if (prof) {
      setProfile(prof);
      setFullName(prof.full_name || '');
      setLanguage(prof.language || 'tr');
    }
    if (therapist) {
      setBio(therapist.bio || '');
      setSpecialization(therapist.specialization || '');
      setLicenseNumber(therapist.license_number || '');
      setClinicName(therapist.clinic_name || '');
      setYearsExperience(therapist.years_experience ?? 0);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await saveTherapistProfile(session.user.id, {
      full_name: fullName,
      specialization,
      license_number: licenseNumber,
      clinic_name: clinicName,
      years_experience: yearsExperience,
      bio,
      language,
    });

    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl">
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <User size={20} className="text-primary" />
          <h3 className="font-bold text-gray-900">Profesyonel Profil</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Ad Soyad</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">E-posta</label>
            <input value={profile?.email || ''} className="input bg-gray-50" disabled />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Uzmanlık Alanı</label>
              <input value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="input" placeholder="Çocuk Konuşma Terapisi" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Lisans Numarası</label>
              <input value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
                <Building2 size={14} /> Klinik Adı
              </label>
              <input value={clinicName} onChange={(e) => setClinicName(e.target.value)} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deneyim (yıl)</label>
              <input type="number" min={0} value={yearsExperience} onChange={(e) => setYearsExperience(parseInt(e.target.value) || 0)} className="input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Biyografi</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="input h-24 resize-none" placeholder="Profesyonel tanıtım" />
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Globe size={20} className="text-primary" />
          <h3 className="font-bold text-gray-900">Dil Ayarları</h3>
        </div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input w-48">
          <option value="tr">Türkçe</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell size={20} className="text-primary" />
          <h3 className="font-bold text-gray-900">Bildirim Ayarları</h3>
        </div>
        <div className="space-y-3">
          {['Yeni danışan bildirimleri', 'Seans hatırlatmaları', 'Klinik uyarıları', 'Rapor bildirimleri'].map((item, i) => (
            <label key={i} className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-700">{item}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-primary accent-primary" />
            </label>
          ))}
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield size={20} className="text-primary" />
          <h3 className="font-bold text-gray-900">Güvenlik</h3>
        </div>
        <button className="btn-secondary text-sm">Şifre Değiştir</button>
      </div>

      <button onClick={handleSave} disabled={isSaving} className="btn-primary flex items-center gap-2">
        <Save size={18} />
        {isSaving ? 'Kaydediliyor...' : saved ? 'Kaydedildi ✓' : 'Değişiklikleri Kaydet'}
      </button>
    </div>
  );
}
