'use client';

import { useState } from 'react';
import { sendAnnouncement, requireAdmin } from '@/lib/admin';
import { PageHeader } from '@/components/admin/AdminWidgets';
import { Send, Bell } from 'lucide-react';

export default function AdminNotificationsPage() {
  const [form, setForm] = useState({
    title: '',
    body: '',
    announcement_type: 'global',
    target_roles: [] as string[],
  });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const handleSend = async () => {
    if (!form.title.trim() || !form.body.trim()) return;
    setSending(true);
    const adminId = await requireAdmin();
    if (!adminId) return;
    const res = await sendAnnouncement(adminId, {
      ...form,
      target_roles: form.target_roles.length ? form.target_roles : undefined,
    });
    setResult(res.sent);
    setForm({ title: '', body: '', announcement_type: 'global', target_roles: [] });
    setSending(false);
  };

  const toggleRole = (role: string) => {
    setForm((f) => ({
      ...f,
      target_roles: f.target_roles.includes(role)
        ? f.target_roles.filter((r) => r !== role)
        : [...f.target_roles, role],
    }));
  };

  return (
    <div>
      <PageHeader title="Duyuru Sistemi" description="Global duyurular, bakım bildirimleri ve kampanya mesajları" />

      {result != null && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 mb-6 text-sm">
          ✓ {result} kullanıcıya bildirim gönderildi
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl shadow-sm">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">Duyuru Tipi</label>
            <select value={form.announcement_type} onChange={(e) => setForm({ ...form, announcement_type: e.target.value })} className="input">
              <option value="global">Global Duyuru</option>
              <option value="maintenance">Bakım Bildirimi</option>
              <option value="campaign">Kampanya Mesajı</option>
              <option value="sponsor">Sponsor Etkinliği</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">Başlık</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" placeholder="Duyuru başlığı" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">Mesaj</label>
            <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="input h-32 resize-none" placeholder="Duyuru içeriği..." />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Hedef Roller (boş = tümü)</label>
            <div className="flex gap-2 flex-wrap">
              {['parent', 'adult', 'therapist'].map((role) => (
                <button
                  key={role}
                  onClick={() => toggleRole(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${form.target_roles.includes(role) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleSend} disabled={sending} className="btn-primary flex items-center gap-2">
            <Send size={16} /> {sending ? 'Gönderiliyor...' : 'Duyuru Gönder'}
          </button>
        </div>
      </div>
    </div>
  );
}
