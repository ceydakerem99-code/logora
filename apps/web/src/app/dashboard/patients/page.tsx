'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { searchPatients, type UnifiedPatient } from '@/lib/therapist';
import { getDisorderLabel } from '@logora/shared/analytics';
import type { DisorderType } from '@logora/shared/types/database';
import { EngagementBadge, PatientTypeBadge } from '@/components/therapist/ClinicalWidgets';
import { Search, UserPlus, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

function PatientCard({ patient, onClick }: { patient: UnifiedPatient; onClick: () => void }) {
  const scoreColor = patient.overallScore >= 80 ? 'text-emerald-600 bg-emerald-50' : patient.overallScore >= 60 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';

  return (
    <div
      onClick={onClick}
      className="card hover:shadow-md transition-all cursor-pointer group border border-gray-100 hover:border-primary/20"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-11 h-11 rounded-full bg-primary-50 flex items-center justify-center shrink-0">
          <span className="text-primary font-bold">{patient.childName[0]}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">{patient.childName}</h4>
            <PatientTypeBadge type={patient.patientType} />
            {patient.hasRiskAlert && <AlertTriangle size={14} className="text-amber-500" />}
          </div>
          <p className="text-xs text-gray-400">{patient.parentName}</p>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${scoreColor}`}>%{patient.overallScore}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
        <div className="bg-gray-50 rounded-lg px-2.5 py-2">
          <p className="text-gray-400">Yaş / Bozukluk</p>
          <p className="font-medium text-gray-700">{patient.age > 0 ? `${patient.age} yaş` : '—'} · {patient.disorderLabel}</p>
        </div>
        <div className="bg-gray-50 rounded-lg px-2.5 py-2">
          <p className="text-gray-400">Aktif Plan</p>
          <p className="font-medium text-gray-700 truncate">{patient.activePlanTitle ?? 'Atanmamış'}</p>
        </div>
        <div className="bg-gray-50 rounded-lg px-2.5 py-2">
          <p className="text-gray-400">Seviye</p>
          <p className="font-medium text-gray-700">Sv. {patient.currentLevel}</p>
        </div>
        <div className="bg-gray-50 rounded-lg px-2.5 py-2">
          <p className="text-gray-400">Son Aktivite</p>
          <p className="font-medium text-gray-700">{patient.lastActivityLabel}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-50">
        <EngagementBadge status={patient.streakStatus} />
        <div className="flex items-center gap-1 text-xs font-semibold">
          {patient.improvementPercent >= 0 ? (
            <TrendingUp size={14} className="text-emerald-500" />
          ) : (
            <TrendingDown size={14} className="text-red-500" />
          )}
          <span className={patient.improvementPercent >= 0 ? 'text-emerald-600' : 'text-red-600'}>
            {patient.improvementPercent >= 0 ? '+' : ''}{patient.improvementPercent}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<UnifiedPatient[]>([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [patientType, setPatientType] = useState<'all' | 'child' | 'adult'>('all');
  const [disorderFilter, setDisorderFilter] = useState<DisorderType | 'all'>('all');
  const [progressFilter, setProgressFilter] = useState<'all' | 'high' | 'medium' | 'low' | 'regression'>('all');
  const [inactivityFilter, setInactivityFilter] = useState<'all' | 'active' | 'inactive' | 'at_risk'>('all');
  const [riskOnly, setRiskOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPatients();
  }, [search, patientType, disorderFilter, progressFilter, inactivityFilter, riskOnly]);

  const loadPatients = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const results = await searchPatients(session.user.id, {
      query: search || undefined,
      patientType,
      disorder: disorderFilter,
      progress: progressFilter,
      inactivity: inactivityFilter,
      riskAlertsOnly: riskOnly,
    });
    setPatients(results);
    setIsLoading(false);
  };

  const handleAddPatient = async () => {
    if (!newEmail.trim()) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: profile } = await supabase.from('profiles').select('id, role').eq('email', newEmail.trim()).single();
    if (!profile) {
      alert('Bu e-posta ile kayıtlı kullanıcı bulunamadı.');
      return;
    }

    await supabase.from('therapist_patient_links').insert({
      therapist_id: session.user.id,
      patient_id: profile.id,
      status: 'active',
    });

    setShowAddModal(false);
    setNewEmail('');
    loadPatients();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="relative flex-1 max-w-md min-w-[200px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="İsim, bozukluk, plan ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
          <UserPlus size={18} /> Yeni Danışan
        </button>
      </div>

      <div className="flex gap-2 mb-3 flex-wrap">
        {(['all', 'child', 'adult'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setPatientType(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${patientType === t ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            {t === 'all' ? 'Tümü' : t === 'child' ? 'Çocuk' : 'Yetişkin'}
          </button>
        ))}
        <span className="w-px h-6 bg-gray-200 self-center mx-1" />
        {(['all', 'articulation', 'stuttering', 'phonological', 'apraxia'] as const).map((d) => (
          <button
            key={d}
            onClick={() => setDisorderFilter(d)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${disorderFilter === d ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            {d === 'all' ? 'Tüm Bozukluklar' : getDisorderLabel(d)}
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          ['all', 'Tüm İlerleme'],
          ['high', 'Yüksek (%80+)'],
          ['medium', 'Orta'],
          ['low', 'Düşük'],
          ['regression', 'Gerileme'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setProgressFilter(k)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${progressFilter === k ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            {label}
          </button>
        ))}
        <span className="w-px h-6 bg-gray-200 self-center mx-1" />
        {([
          ['all', 'Tüm Aktivite'],
          ['active', 'Aktif'],
          ['at_risk', 'Risk'],
          ['inactive', 'Pasif'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setInactivityFilter(k)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${inactivityFilter === k ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => setRiskOnly(!riskOnly)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 ${riskOnly ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          <AlertTriangle size={12} /> Uyarılı
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-400">Yükleniyor...</div>
      ) : patients.length === 0 ? (
        <div className="text-center py-20 text-gray-400 card">
          {search ? 'Filtrelere uygun danışan bulunamadı.' : 'Henüz danışan eklenmemiş.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {patients.map((patient) => (
            <PatientCard
              key={patient.linkId}
              patient={patient}
              onClick={() => router.push(`/dashboard/patients/${patient.childId ?? patient.patientId}`)}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Yeni Danışan Ekle</h3>
            <p className="text-sm text-gray-500 mb-4">Ebeveyn veya yetişkin danışanın kayıtlı e-posta adresini girin.</p>
            <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="danisan@mail.com" className="input mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleAddPatient} className="btn-primary flex-1">Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
