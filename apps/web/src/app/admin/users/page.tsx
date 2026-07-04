'use client';

import { useEffect, useState } from 'react';
import { fetchAdminUsers, updateUserStatus, requireAdmin, type AdminUserRow } from '@/lib/admin';
import { AdminTable, FilterPills, PageHeader, StatusBadge } from '@/components/admin/AdminWidgets';
import { Search, Ban, Trash2, RotateCcw } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [adminId, setAdminId] = useState<string | null>(null);

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    const data = await fetchAdminUsers({ query: search || undefined, role: role as any, status: status as any, flaggedOnly });
    setUsers(data);
  };

  useEffect(() => { load(); }, [search, role, status, flaggedOnly]);

  const handleStatus = async (userId: string, newStatus: 'active' | 'suspended' | 'deleted') => {
    if (!adminId) return;
    await updateUserStatus(adminId, userId, newStatus);
    load();
  };

  return (
    <div>
      <PageHeader title="Kullanıcı Yönetimi" description="Tüm kullanıcıları arayın, filtreleyin ve yönetin" />

      <div className="relative max-w-md mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="İsim veya e-posta ara..." className="input pl-9 w-full" />
      </div>

      <FilterPills
        value={role}
        onChange={setRole}
        options={[
          { value: 'all', label: 'Tüm Roller' },
          { value: 'parent', label: 'Ebeveyn' },
          { value: 'adult', label: 'Yetişkin' },
          { value: 'therapist', label: 'Terapist' },
          { value: 'admin', label: 'Admin' },
        ]}
      />
      <FilterPills
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'Tüm Durumlar' },
          { value: 'active', label: 'Aktif' },
          { value: 'suspended', label: 'Askıda' },
          { value: 'deleted', label: 'Silindi' },
        ]}
      />
      <button
        onClick={() => setFlaggedOnly(!flaggedOnly)}
        className={`mb-4 px-3 py-1.5 rounded-lg text-xs font-semibold ${flaggedOnly ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'}`}
      >
        🚩 İşaretli Hesaplar
      </button>

      <AdminTable
        columns={[
          { key: 'full_name', label: 'Ad Soyad' },
          { key: 'email', label: 'E-posta' },
          { key: 'role', label: 'Rol', render: (r) => <span className="capitalize font-medium">{String(r.role)}</span> },
          { key: 'status', label: 'Durum', render: (r) => <StatusBadge status={String(r.status ?? 'active')} /> },
          { key: 'childCount', label: 'Çocuk', render: (r) => (r.childCount as number) > 0 ? String(r.childCount) : '—' },
          { key: 'last_active_at', label: 'Son Aktivite', render: (r) => r.last_active_at ? new Date(String(r.last_active_at)).toLocaleDateString('tr-TR') : '—' },
          {
            key: 'actions',
            label: 'İşlemler',
            render: (r) => (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                {r.status !== 'suspended' && (
                  <button onClick={() => handleStatus(String(r.id), 'suspended')} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded" title="Askıya al"><Ban size={14} /></button>
                )}
                {r.status === 'suspended' && (
                  <button onClick={() => handleStatus(String(r.id), 'active')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Aktifleştir"><RotateCcw size={14} /></button>
                )}
                <button onClick={() => handleStatus(String(r.id), 'deleted')} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Sil"><Trash2 size={14} /></button>
              </div>
            ),
          },
        ]}
        rows={users as unknown as Record<string, unknown>[]}
      />
    </div>
  );
}
