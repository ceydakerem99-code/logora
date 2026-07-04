'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { fetchUnifiedPatients, fetchVoiceAnalysis } from '@/lib/therapist';
import { PhonemeHeatmapGrid, MetricCard } from '@/components/therapist/ClinicalWidgets';
import { Mic, TrendingUp, Activity, Pause, Volume2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function VoiceAnalysisPage() {
  const [patients, setPatients] = useState<Array<{ id: string; label: string; isChild: boolean }>>([]);
  const [selectedId, setSelectedId] = useState('');
  const [isChild, setIsChild] = useState(true);
  const [analysis, setAnalysis] = useState<Awaited<ReturnType<typeof fetchVoiceAnalysis>> | null>(null);
  const [sessionTrend, setSessionTrend] = useState<Array<{ label: string; score: number; pronunciation: number; fluency: number }>>([]);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const list = await fetchUnifiedPatients(session.user.id);
      const mapped = list.map((p) => ({
        id: p.childId ?? p.patientId,
        label: p.childName,
        isChild: !!p.childId,
      }));
      setPatients(mapped);
      if (mapped[0]) {
        setSelectedId(mapped[0].id);
        setIsChild(mapped[0].isChild);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    (async () => {
      const result = await fetchVoiceAnalysis(selectedId, isChild);
      setAnalysis(result);

      const { data: sessions } = isChild
        ? await supabase.from('child_therapy_sessions').select('avg_score, avg_pronunciation, avg_fluency, created_at').eq('child_id', selectedId).order('created_at', { ascending: true }).limit(12)
        : { data: [] };

      setSessionTrend(
        (sessions ?? []).map((s, i) => ({
          label: `S${i + 1}`,
          score: s.avg_score ?? 0,
          pronunciation: s.avg_pronunciation ?? 0,
          fluency: s.avg_fluency ?? 0,
        })),
      );
    })();
  }, [selectedId, isChild]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Mic size={22} className="text-primary" />
            Ses Analizi Merkezi
          </h1>
          <p className="text-sm text-gray-500 mt-1">Telaffuz, akıcılık, hız, duraklamalar ve fonem ısı haritaları</p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => {
            const p = patients.find((x) => x.id === e.target.value);
            setSelectedId(e.target.value);
            setIsChild(p?.isChild ?? false);
          }}
          className="input w-64"
        >
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>

      {!analysis ? (
        <div className="text-center py-20 text-gray-400">Analiz yükleniyor...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
            <MetricCard icon={Volume2} label="Telaffuz" value={`%${analysis.pronunciation}`} accent="bg-violet-600" />
            <MetricCard icon={Activity} label="Akıcılık" value={`%${analysis.fluency}`} accent="bg-sky-600" />
            <MetricCard icon={TrendingUp} label="Hız / Skor" value={`%${analysis.speed}`} accent="bg-emerald-600" />
            <MetricCard icon={Pause} label="Duraklama" value={`%${analysis.pause}`} accent="bg-amber-500" />
            <MetricCard icon={Mic} label="Genel" value={`%${analysis.overall}`} accent="bg-primary" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4">Seans Karşılaştırması</h3>
              {sessionTrend.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">Karşılaştırma için yeterli seans yok</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={sessionTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2} name="Genel" />
                    <Line type="monotone" dataKey="pronunciation" stroke="#8B5CF6" strokeWidth={2} name="Telaffuz" />
                    <Line type="monotone" dataKey="fluency" stroke="#0EA5E9" strokeWidth={2} name="Akıcılık" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <PhonemeHeatmapGrid phonemes={analysis.phonemes} title="Fonem Isı Haritası" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h4 className="font-semibold text-gray-900 mb-3">En Güçlü Fonemler</h4>
              {analysis.phonemes.slice(0, 5).map((p) => (
                <div key={p.phoneme} className="flex justify-between py-2 border-b border-gray-50 text-sm">
                  <span className="font-bold uppercase">{p.phoneme}</span>
                  <span className="text-emerald-600 font-bold">%{p.accuracy}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <h4 className="font-semibold text-gray-900 mb-3">Tekrarlayan Zayıf Fonemler</h4>
              {[...analysis.phonemes].reverse().slice(0, 5).map((p) => (
                <div key={p.phoneme} className="flex justify-between py-2 border-b border-gray-50 text-sm">
                  <span className="font-bold uppercase">{p.phoneme}</span>
                  <span className="text-red-600 font-bold">%{p.accuracy}</span>
                </div>
              ))}
            </div>
          </div>

          {selectedId && (
            <div className="mt-6 text-center">
              <Link href={`/dashboard/patients/${selectedId}`} className="text-primary text-sm font-medium hover:underline">
                Danışan profiline git →
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
