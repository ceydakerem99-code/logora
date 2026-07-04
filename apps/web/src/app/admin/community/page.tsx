'use client';

import { useEffect, useState } from 'react';
import {
  fetchCommunityPostsAdmin,
  fetchCommunityReportsAdmin,
  moderatePost,
  reviewCommunityReport,
  requireAdmin,
  updateUserStatus,
} from '@/lib/admin';
import { PageHeader, StatusBadge } from '@/components/admin/AdminWidgets';
import { Pin, Trash2, MessageSquare, Flag, Ban, CheckCircle } from 'lucide-react';

type Tab = 'posts' | 'reports';

export default function AdminCommunityPage() {
  const [tab, setTab] = useState<Tab>('posts');
  const [posts, setPosts] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [communityFilter, setCommunityFilter] = useState('all');

  const load = async () => {
    const id = await requireAdmin();
    setAdminId(id);
    const [postsData, reportsData] = await Promise.all([
      fetchCommunityPostsAdmin(),
      fetchCommunityReportsAdmin(),
    ]);
    setPosts(
      communityFilter === 'all'
        ? postsData
        : postsData.filter((p) => (p.community_type ?? p.category) === communityFilter)
    );
    setReports(reportsData);
  };

  useEffect(() => { load(); }, [communityFilter]);

  const handleMod = async (postId: string, action: 'delete' | 'pin' | 'unpin') => {
    if (!adminId) return;
    await moderatePost(adminId, postId, action);
    load();
  };

  const handleReport = async (
    reportId: string,
    action: 'actioned' | 'dismissed',
    opts?: { suspendUserId?: string; removePostId?: string }
  ) => {
    if (!adminId) return;
    await reviewCommunityReport(adminId, reportId, action, opts);
    load();
  };

  const reasonLabels: Record<string, string> = {
    spam: 'Spam',
    abuse: 'Taciz',
    misinformation: 'Yanlış Bilgi',
    inappropriate: 'Uygunsuz',
    other: 'Diğer',
  };

  return (
    <div>
      <PageHeader title="Topluluk Moderasyonu" description="Ebeveyn ve terapist topluluklarını yönetin" />

      <div className="flex gap-2 mb-4">
        {(['posts', 'reports'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {t === 'posts' ? 'Gönderiler' : `Bildirimler${reports.filter((r) => r.status === 'pending').length ? ` (${reports.filter((r) => r.status === 'pending').length})` : ''}`}
          </button>
        ))}
      </div>

      {tab === 'posts' && (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">
            {['all', 'parent', 'therapist'].map((c) => (
              <button
                key={c}
                onClick={() => setCommunityFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${communityFilter === c ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                {c === 'all' ? 'Tümü' : c === 'parent' ? 'Ebeveyn' : 'Terapist'}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className={`bg-white rounded-xl border p-4 shadow-sm ${post.status === 'flagged' ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {post.is_pinned && <Pin size={14} className="text-indigo-600" />}
                      {post.status === 'flagged' && <Flag size={14} className="text-amber-600" />}
                      <p className="font-semibold text-slate-900">{post.title}</p>
                      <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {post.community_type ?? post.category}
                      </span>
                      {post.status && post.status !== 'active' && (
                        <StatusBadge status={post.status === 'removed' ? 'suspended' : 'pending'} />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{post.content}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {post.profiles?.full_name} · {new Date(post.created_at).toLocaleDateString('tr-TR')} · ❤️ {post.likes_count} · <MessageSquare size={10} className="inline" /> {post.comments_count}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleMod(post.id, post.is_pinned ? 'unpin' : 'pin')} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg" title="Sabitle"><Pin size={16} /></button>
                    <button onClick={() => handleMod(post.id, 'delete')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Kaldır"><Trash2 size={16} /></button>
                    {post.user_id && (
                      <button
                        onClick={() => adminId && updateUserStatus(adminId, post.user_id, 'suspended').then(load)}
                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"
                        title="Kullanıcıyı askıya al"
                      >
                        <Ban size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {!posts.length && <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">Gönderi yok</div>}
          </div>
        </>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Flag size={14} className="text-amber-600" />
                    <span className="font-semibold text-slate-900">{reasonLabels[report.reason] ?? report.reason}</span>
                    <StatusBadge status={report.status === 'pending' ? 'pending' : report.status === 'actioned' ? 'active' : 'suspended'} />
                  </div>
                  <p className="text-sm text-slate-600">
                    {report.target_type === 'post' ? 'Gönderi' : 'Yorum'} · {report.reporterName}
                  </p>
                  {report.details && <p className="text-xs text-slate-500 mt-1">{report.details}</p>}
                  <p className="text-xs text-slate-400 mt-2">{new Date(report.created_at).toLocaleDateString('tr-TR')}</p>
                </div>
                {report.status === 'pending' && (
                  <div className="flex gap-1 shrink-0">
                    {report.target_type === 'post' && (
                      <button
                        onClick={() => handleReport(report.id, 'actioned', { removePostId: report.target_id })}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Gönderiyi kaldır"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleReport(report.id, 'actioned')}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      title="İşlem yapıldı"
                    >
                      <CheckCircle size={16} />
                    </button>
                    <button
                      onClick={() => handleReport(report.id, 'dismissed')}
                      className="px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-lg"
                    >
                      Reddet
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {!reports.length && <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">Bildirim yok</div>}
        </div>
      )}
    </div>
  );
}
