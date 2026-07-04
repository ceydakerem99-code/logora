'use client';

import { useEffect, useState } from 'react';
import { fetchTherapistVerifications, verifyTherapist, requireAdmin, type TherapistVerificationRow } from '@/lib/admin';
import { AdminTable, FilterPills, PageHeader, StatusBadge } from '@/components/admin/AdminWidgets';
import { CheckCircle, XCircle, FileText } from 'lucide-react';

export default function AdminTherapistsPage() {
  const [therapists, setTherapists] = useState<TherapistVerificationRow[]>([]);
  const [status, setStatus] = useState('pending');
  const [adminId, setAdminId] = useState<string | null>(null);
  const [selected, setSelected] = useState<TherapistVerificationRow | null>(null);
  const [notes, setNotes] = useState('');

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setTherapists(await fetchTherapistVerifications(status));
  };

  useEffect(() => { load(); }, [status]);

  const handleVerify = async (action: 'approved' | 'rejected') => {
    if (!adminId || !selected) return;
    await verifyTherapist(adminId, selected.id, action, notes);
    setSelected(null);
    setNotes('');
    load();
  };

  return (
    <div>
      <PageHeader title="Terapist Doğrulama" description="Lisans incelemesi, onay ve red işlemleri" />

      <FilterPills
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'Tümü' },
          { value: 'pending', label: 'Bekleyen' },
          { value: 'approved', label: 'Onaylı' },
          { value: 'rejected', label: 'Reddedildi' },
        ]}
      />

      <AdminTable
        columns={[
          { key: 'full_name', label: 'Terapist' },
          { key: 'email', label: 'E-posta' },
          { key: 'specialization', label: 'Uzmanlık', render: (r) => String(r.specialization ?? '—') },
          { key: 'license_number', label: 'Lisans No' },
          { key: 'clinic_name', label: 'Klinik', render: (r) => String(r.clinic_name ?? '—') },
          { key: 'verification_status', label: 'Durum', render: (r) => <StatusBadge status={String(r.verification_status)} /> },
        ]}
        rows={therapists as unknown as Record<string, unknown>[]}
        onRowClick={(r) => setSelected(r as unknown as TherapistVerificationRow)}
      />

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-1">{selected.full_name}</h3>
            <p className="text-sm text-slate-500 mb-4">{selected.email}</p>
            <div className="space-y-2 text-sm mb-4 bg-slate-50 rounded-lg p-4">
              <p><strong>Uzmanlık:</strong> {selected.specialization ?? '—'}</p>
              <p><strong>Lisans:</strong> {selected.license_number ?? '—'}</p>
              <p><strong>Klinik:</strong> {selected.clinic_name ?? '—'}</p>
              <p><strong>Deneyim:</strong> {selected.years_experience ?? 0} yıl</p>
            </div>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input h-20 resize-none mb-4" placeholder="İnceleme notu veya ek belge talebi..." />
            <div className="flex gap-3">
              <button onClick={() => handleVerify('rejected')} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 text-red-700 font-semibold hover:bg-red-100">
                <XCircle size={18} /> Reddet
              </button>
              <button onClick={() => handleVerify('approved')} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
                <CheckCircle size={18} /> Onayla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
