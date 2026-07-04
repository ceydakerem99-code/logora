'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  buildChildAnalytics,
  generateTherapistReport,
  formatReportAsHtml,
  type VoiceRecordItem,
  type TherapySessionRow,
} from '@logora/shared/analytics';
import { fetchPatientTimeline, fetchTherapyPlans, type TimelineEvent } from '@/lib/therapist';
import { PhonemeHeatmapGrid, TimelineList, PatientTypeBadge } from '@/components/therapist/ClinicalWidgets';
import type { TherapyPlanFull } from '@/lib/therapist';
import type { DisorderType } from '@logora/shared/types/database';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ArrowLeft, Mic, Plus } from 'lucide-react';
import Link from 'next/link';

type Tab = 'overview' | 'history' | 'plans' | 'speech' | 'phonemes' | 'recordings' | 'notes' | 'timeline';

export default function PatientDetailPage() {
  const { id } = useParams();
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState(7);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [isChild, setIsChild] = useState(true);
  const [analytics, setAnalytics] = useState<ReturnType<typeof buildChildAnalytics> | null>(null);
  const [records, setRecords] = useState<VoiceRecordItem[]>([]);
  const [sessions, setSessions] = useState<TherapySessionRow[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [plans, setPlans] = useState<TherapyPlanFull[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [notes, setNotes] = useState<Array<{ id: string; content: string; created_at: string }>>([]);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState('progress');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    const targetId = id as string;

    const { data: child } = await supabase.from('child_profiles').select('*').eq('id', targetId).maybeSingle();
    const childPatient = !!child;
    setIsChild(childPatient);

    if (child) {
      setChildName(child.full_name);
      setChildAge(child.age);
      setPatientId(child.parent_id);
    } else {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', targetId).maybeSingle();
      if (profile) {
        setChildName(profile.full_name);
        setChildAge(0);
        setPatientId(targetId);
      }
    }

    const sessionQuery = childPatient
      ? supabase.from('child_therapy_sessions').select('*').eq('child_id', targetId).order('created_at', { ascending: true })
      : Promise.resolve({ data: [] });

    const { data: sessionsData } = await sessionQuery;
    setSessions((sessionsData ?? []) as TherapySessionRow[]);

    const { data: snapshot } = childPatient
      ? await supabase.from('child_analytics_snapshots').select('*').eq('child_id', targetId).order('created_at', { ascending: false }).limit(1).maybeSingle()
      : { data: null };

    const voiceQuery = childPatient
      ? supabase.from('voice_records').select('*').eq('child_id', targetId).order('created_at', { ascending: false }).limit(50)
      : supabase.from('voice_records').select('*').eq('user_id', targetId).order('created_at', { ascending: false }).limit(50);

    const { data: voiceData } = await voiceQuery;

    const voiceRecords: VoiceRecordItem[] = (voiceData ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      childId: r.child_id as string,
      expectedText: r.expected_text as string,
      transcript: r.transcript as string,
      audioUrl: r.audio_url as string,
      pronunciationScore: (r.pronunciation_score as number) ?? 0,
      fluencyScore: (r.fluency_score as number) ?? 0,
      speedScore: (r.speed_score as number) ?? 0,
      overallScore: (r.overall_score as number) ?? 0,
      phonemeAnalysis: r.phoneme_analysis as Record<string, number>,
      createdAt: r.created_at as string,
    }));

    setRecords(voiceRecords);

    const built = buildChildAnalytics({
      childId: targetId,
      childName: child?.full_name ?? childName ?? 'Danışan',
      age: child?.age ?? childAge,
      disorder: (snapshot?.disorder as DisorderType) ?? 'articulation',
      sessions: (sessionsData ?? []) as TherapySessionRow[],
      voiceRecords,
      snapshot: snapshot ?? undefined,
    });

    setAnalytics(built);

    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const [noteData, timelineData, allPlans] = await Promise.all([
        supabase
          .from('therapist_notes')
          .select('*')
          .eq('therapist_id', session.user.id)
          .or(childPatient ? `child_id.eq.${targetId}` : `patient_id.eq.${targetId}`)
          .order('created_at', { ascending: false }),
        fetchPatientTimeline(session.user.id, targetId, childPatient),
        fetchTherapyPlans(session.user.id),
      ]);
      if (noteData.data) setNotes(noteData.data);
      setTimeline(timelineData);
      setPlans(allPlans.filter((p) => (childPatient ? p.child_id === targetId : p.patient_id === targetId && !p.child_id)));
    }
  };

  const addNote = async () => {
    if (!newNote.trim()) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await supabase.from('therapist_notes').insert({
      therapist_id: session.user.id,
      patient_id: patientId,
      child_id: id,
      content: newNote.trim(),
      note_type: noteType,
      visible_to_parent: true,
    });
    setNewNote('');
    fetchData();
  };

  const exportReport = () => {
    if (!analytics) return;
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 7);
    const report = generateTherapistReport(analytics, 'weekly', start.toISOString(), now.toISOString());
    const html = formatReportAsHtml(report);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Genel Bilgi' },
    { key: 'history', label: 'Terapi Geçmişi' },
    { key: 'plans', label: 'Atanan Planlar' },
    { key: 'recordings', label: 'Ses Kayıtları' },
    { key: 'speech', label: 'İlerleme Grafikleri' },
    { key: 'phonemes', label: 'Fonem Analizi' },
    { key: 'notes', label: 'Terapist Notları' },
    { key: 'timeline', label: 'Zaman Çizelgesi' },
  ];

  if (!analytics) {
    return <div className="text-center py-20 text-gray-400">Yükleniyor...</div>;
  }

  const phonemes = analytics.phonemes.all;

  return (
    <div>
      <Link href="/dashboard/patients" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={18} /> Danışanlara Dön
      </Link>

      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-primary text-2xl font-bold">{childName[0] || '?'}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-900">{childName}</h2>
              <PatientTypeBadge type={isChild ? 'child' : 'adult'} />
            </div>
            <p className="text-gray-500">{childAge > 0 ? `${childAge} yaş · ` : ''}{analytics.disorderLabel} · Dünya {analytics.currentWorld}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm text-gray-500">Telaffuz</p>
            <p className="text-3xl font-bold text-primary">%{analytics.speechPerformance.currentPronunciation}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 w-fit flex-wrap">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`px-5 py-2.5 rounded-lg text-sm font-medium ${activeTab === tab.key ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Telaffuz Trendi</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.speechPerformance.pronunciationHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#7C3AED" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Genel İlerleme</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-primary">{analytics.overallProgress.totalSessions}</p>
                <p className="text-xs text-gray-500">Seans</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{analytics.consistency.sessionsThisWeek}</p>
                <p className="text-xs text-gray-500">Bu Hafta</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">{analytics.streakDays}</p>
                <p className="text-xs text-gray-500">Seri (gün)</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-600">%{analytics.engagementScore}</p>
                <p className="text-xs text-gray-500">Katılım</p>
              </div>
            </div>
            <button onClick={exportReport} className="btn-primary w-full mt-4 text-sm">Haftalık Rapor (PDF)</button>
          </div>
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-3">En Güçlü Alanlar</h4>
            {analytics.phonemes.strongest.slice(0, 5).map((p) => (
              <div key={p.phoneme} className="flex justify-between py-2 border-b border-gray-50 text-sm">
                <span className="uppercase font-medium">{p.phoneme}</span>
                <span className="text-emerald-600 font-bold">%{p.accuracy}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-3">En Zayıf Alanlar</h4>
            {analytics.phonemes.weakest.slice(0, 5).map((p) => (
              <div key={p.phoneme} className="flex justify-between py-2 border-b border-gray-50 text-sm">
                <span className="uppercase font-medium">{p.phoneme}</span>
                <span className="text-red-600 font-bold">%{p.accuracy}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Tamamlanan Seanslar</h3>
          <div className="space-y-2">
            {[...sessions].reverse().map((s) => (
              <div key={s.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <p className="font-medium text-sm">{s.game_id ?? 'Egzersiz'} · Seviye {s.therapy_level ?? '-'}</p>
                  <p className="text-xs text-gray-400">{new Date(s.created_at).toLocaleString('tr-TR')} · {Math.round((s.duration_seconds ?? 0) / 60)} dk</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">%{s.avg_score ?? 0}</p>
                  <p className="text-xs text-gray-400">Tel: %{s.avg_pronunciation ?? 0}</p>
                </div>
              </div>
            ))}
            {sessions.length === 0 && <p className="text-center py-8 text-gray-400">Seans geçmişi boş</p>}
          </div>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-4">
          {plans.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">Atanmış terapi planı yok</div>
          ) : (
            plans.map((plan) => (
              <div key={plan.id} className="card">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{plan.title}</h4>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${plan.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                    {plan.is_active ? 'Aktif' : 'Tamamlandı'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-3">{plan.description}</p>
                <div className="space-y-1">
                  {plan.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-50">
                      <span>{item.title}</span>
                      <span className="text-gray-400">{item.exercise_type} · Sv.{item.difficulty}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="card">
          <h3 className="font-bold text-gray-900 mb-4">Danışan Zaman Çizelgesi</h3>
          <TimelineList events={timeline} />
        </div>
      )}

      {activeTab === 'speech' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-bold mb-4">Akıcılık</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={analytics.speechPerformance.fluencyHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 className="font-bold mb-4">Tekrar Sıklığı</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.speechPerformance.retryPatterns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis fontSize={12} />
                <Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'phonemes' && (
        <PhonemeHeatmapGrid phonemes={phonemes.map((p) => ({ phoneme: p.phoneme, accuracy: p.accuracy }))} />
      )}

      {activeTab === 'recordings' && (
        <div className="space-y-3">
          {records.map((record) => (
            <div key={record.id} className="card flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center">
                <Mic size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{record.expectedText || record.transcript || 'Kayıt'}</p>
                <p className="text-xs text-gray-400">{new Date(record.createdAt).toLocaleString('tr-TR')}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">%{record.overallScore}</p>
                <p className="text-xs text-gray-400">Tel: %{record.pronunciationScore}</p>
              </div>
            </div>
          ))}
          {records.length === 0 && <p className="text-center py-12 text-gray-400">Henüz ses kaydı yok</p>}
        </div>
      )}

      {activeTab === 'notes' && (
        <div>
          <div className="card mb-4">
            <div className="flex gap-2 mb-3">
              {['progress', 'weekly_goal', 'concern', 'parent_instruction'].map((t) => (
                <button key={t} onClick={() => setNoteType(t)} className={`px-3 py-1 rounded-full text-xs font-semibold ${noteType === t ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {t === 'progress' ? 'İlerleme' : t === 'weekly_goal' ? 'Hedef' : t === 'concern' ? 'Endişe' : 'Ebeveyn'}
                </button>
              ))}
            </div>
            <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} className="input h-24 resize-none mb-3" placeholder="Terapi notu (ebeveynler görebilir)..." />
            <button onClick={addNote} className="btn-primary text-sm"><Plus size={16} className="inline mr-1" /> Not Ekle</button>
          </div>
          {notes.map((note) => (
            <div key={note.id} className="card mb-3">
              <p className="text-sm text-gray-700">{note.content}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(note.created_at).toLocaleString('tr-TR')} · Ebeveynlere görünür</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
