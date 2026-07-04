'use client';

import { useEffect, useState } from 'react';
import { fetchAdminRoles, assignAdminRole, fetchAdminUsers, requireAdmin } from '@/lib/admin';
import { PageHeader, AdminTable } from '@/components/admin/AdminWidgets';
import { UserCog, Plus } from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Süper Admin',
  content_admin: 'İçerik Admin',
  support_admin: 'Destek Admin',
  sponsor_admin: 'Sponsor Admin',
  analytics_admin: 'Analitik Admin',
};

export default function AdminRolesPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ userId: '', role: 'content_admin' });

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    setAssignments(await fetchAdminRoles());
    setUsers(await fetchAdminUsers({ role: 'admin' }));
  };

  useEffect(() => { load(); }, []);

  const handleAssign = async () => {
    if (!adminId || !form.userId) return;
    await assignAdminRole(adminId, form.userId, form.role);
    setShowModal(false);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Rol Yönetimi"
        description="Süper admin, içerik, destek, sponsor ve analitik admin rolleri"
        action={
          <button onClick={() => setShowModal(true)} className="btn-primary text-sm flex items-center gap-1">
            <Plus size={14} /> Rol Ata
          </button>
        }
      />

      <AdminTable
        columns={[
          { key: 'name', label: 'Kullanıcı', render: (r) => (r.profiles as any)?.full_name ?? '—' },
          { key: 'email', label: 'E-posta', render: (r) => (r.profiles as any)?.email ?? '—' },
          { key: 'admin_role', label: 'Admin Rolü', render: (r) => ROLE_LABELS[String(r.admin_role)] ?? String(r.admin_role) },
          { key: 'created_at', label: 'Atanma', render: (r) => new Date(String(r.created_at)).toLocaleDateString('tr-TR') },
        ]}
        rows={assignments}
      />

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold mb-4 flex items-center gap-2"><UserCog size={18} /> Admin Rolü Ata</h3>
            <div className="space-y-3">
              <select value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} className="input">
                <option value="">Kullanıcı seçin...</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>)}
              </select>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input">
                {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleAssign} className="btn-primary flex-1">Ata</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
