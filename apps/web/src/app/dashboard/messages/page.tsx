'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchUnifiedPatients } from '@/lib/therapist';
import { Send, MessageSquare } from 'lucide-react';

interface MessageRow {
  id: string;
  patient_id: string;
  child_id: string | null;
  message_type: string;
  subject: string | null;
  content: string;
  created_at: string;
  patientLabel?: string;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [patients, setPatients] = useState<Array<{ id: string; patientId: string; childId?: string; label: string }>>([]);
  const [form, setForm] = useState({
    patientTarget: '',
    messageType: 'recommendation' as 'recommendation' | 'weekly_focus' | 'motivation',
    subject: '',
    content: '',
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const patientList = await fetchUnifiedPatients(session.user.id);
    setPatients(
      patientList.map((p) => ({
        id: p.childId ?? p.patientId,
        patientId: p.patientId,
        childId: p.childId ?? undefined,
        label: p.childName,
      })),
    );

    const { data } = await supabase
      .from('therapist_messages')
      .select('*')
      .eq('therapist_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    const labelMap = new Map(patientList.map((p) => [p.childId ?? p.patientId, p.childName]));
    setMessages(
      (data ?? []).map((m) => ({
        ...m,
        patientLabel: labelMap.get(m.child_id ?? m.patient_id) ?? 'Danışan',
      })),
    );
  };

  const handleSend = async () => {
    if (!form.content.trim() || !form.patientTarget) return;
    setSending(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const target = patients.find((p) => p.id === form.patientTarget);
    await supabase.from('therapist_messages').insert({
      therapist_id: session.user.id,
      patient_id: target?.patientId ?? form.patientTarget,
      child_id: target?.childId ?? null,
      message_type: form.messageType,
      subject: form.subject || null,
      content: form.content.trim(),
    });

    setForm({ ...form, subject: '', content: '' });
    setSending(false);
    load();
  };

  const typeLabel = (t: string) => {
    if (t === 'weekly_focus') return 'Haftalık Hedef';
    if (t === 'motivation') return 'Motivasyon';
    return 'Talimat / Geri Bildirim';
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <MessageSquare size={22} className="text-primary" />
          Asenkron İletişim
        </h1>
        <p className="text-sm text-gray-500 mt-1">Talimatlar, haftalık hedefler ve geri bildirim notları — canlı sohbet yok</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <h3 className="font-bold text-gray-900 mb-4">Yeni Mesaj</h3>
          <div className="space-y-3">
            <select value={form.patientTarget} onChange={(e) => setForm({ ...form, patientTarget: e.target.value })} className="input">
              <option value="">Danışan seçin...</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <select value={form.messageType} onChange={(e) => setForm({ ...form, messageType: e.target.value as typeof form.messageType })} className="input">
              <option value="recommendation">Talimat / Geri Bildirim</option>
              <option value="weekly_focus">Haftalık Hedef</option>
              <option value="motivation">Motivasyon Notu</option>
            </select>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input" placeholder="Konu (opsiyonel)" />
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input h-32 resize-none" placeholder="Mesajınız..." />
            <button onClick={handleSend} disabled={sending} className="btn-primary w-full flex items-center justify-center gap-2">
              <Send size={16} />
              {sending ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-bold text-gray-900 mb-4">Gönderilen Mesajlar</h3>
          <div className="space-y-3">
            {messages.length === 0 ? (
              <div className="card text-center py-12 text-gray-400">Henüz mesaj gönderilmedi</div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="card">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{m.patientLabel}</p>
                      <span className="text-[10px] font-bold uppercase tracking-wide text-primary bg-primary-50 px-2 py-0.5 rounded-full">
                        {typeLabel(m.message_type)}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{new Date(m.created_at).toLocaleDateString('tr-TR')}</span>
                  </div>
                  {m.subject && <p className="text-sm font-medium text-gray-700 mb-1">{m.subject}</p>}
                  <p className="text-sm text-gray-600">{m.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
