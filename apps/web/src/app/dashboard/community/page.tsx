'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import {
  PARENT_TOPICS,
  THERAPIST_TOPICS,
  POST_TYPE_LABELS,
  COMMUNITY_SAFETY_RULES,
  type CommunityPostType,
} from '@logora/shared/community';
import { MessageSquare, Heart, Bookmark, Pin, Plus, Send, Search, Shield } from 'lucide-react';

interface PostRow {
  id: string;
  title: string;
  content: string;
  community_type: string;
  post_type: string;
  topic: string | null;
  tags: string[];
  likes_count: number;
  comments_count: number;
  saves_count: number;
  is_pinned: boolean;
  reactions_summary: Record<string, number>;
  created_at: string;
  author_name: string;
  author_badges: string[];
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [pinnedPosts, setPinnedPosts] = useState<PostRow[]>([]);
  const [role, setRole] = useState<'therapist' | 'parent' | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showSaved, setShowSaved] = useState(false);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newPostType, setNewPostType] = useState<CommunityPostType>('text');
  const [newTopic, setNewTopic] = useState<string | null>(null);

  const communityType = role === 'parent' ? 'parent' : 'therapist';
  const topics = role === 'parent' ? PARENT_TOPICS : THERAPIST_TOPICS;

  const mapPost = (p: any, badges: string[] = []): PostRow => ({
    id: p.id,
    title: p.title,
    content: p.content,
    community_type: p.community_type,
    post_type: p.post_type,
    topic: p.topic,
    tags: p.tags ?? [],
    likes_count: p.likes_count,
    comments_count: p.comments_count,
    saves_count: p.saves_count ?? 0,
    is_pinned: p.is_pinned,
    reactions_summary: p.reactions_summary ?? {},
    created_at: p.created_at,
    author_name: p.profiles?.full_name || 'Üye',
    author_badges: badges,
  });

  const fetchPosts = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (!profile || profile.role === 'adult') {
      setRole(null);
      return;
    }

    const userRole = profile.role as 'therapist' | 'parent';
    setRole(userRole);
    const ctype = userRole === 'parent' ? 'parent' : 'therapist';

    if (showSaved) {
      const { data: saved } = await supabase
        .from('community_saved_posts')
        .select('post_id, community_posts(*, profiles!community_posts_user_id_fkey(full_name))')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      const rows = (saved ?? []).map((s: any) => s.community_posts).filter(Boolean);
      setPosts(rows.map((p: any) => mapPost(p)));
      setPinnedPosts([]);
      return;
    }

    if (search.trim()) {
      const { data } = await supabase.rpc('search_community_posts', {
        p_query: search.trim(),
        p_community_type: ctype,
        p_topic: topic,
        p_limit: 50,
      });
      const mapped = (data ?? []).map((p: any) => mapPost(p));
      setPinnedPosts(mapped.filter((p) => p.is_pinned));
      setPosts(mapped.filter((p) => !p.is_pinned));
      return;
    }

    let query = supabase
      .from('community_posts')
      .select('*, profiles!community_posts_user_id_fkey(full_name)')
      .eq('community_type', ctype)
      .eq('status', 'active')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50);

    if (topic) query = query.eq('topic', topic);

    const { data } = await query;
    const mapped = (data ?? []).map((p: any) => mapPost(p));
    setPinnedPosts(mapped.filter((p) => p.is_pinned));
    setPosts(mapped.filter((p) => !p.is_pinned));
  }, [search, topic, showSaved]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCreatePost = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    await supabase.rpc('create_community_post', {
      p_title: newTitle.trim(),
      p_content: newContent.trim(),
      p_post_type: newPostType,
      p_topic: newTopic,
      p_tags: [],
    });

    setShowNewPost(false);
    setNewTitle('');
    setNewContent('');
    setNewPostType('text');
    setNewTopic(null);
    fetchPosts();
  };

  const handleReaction = async (postId: string) => {
    await supabase.rpc('toggle_community_reaction', { p_post_id: postId, p_reaction: 'like' });
    fetchPosts();
  };

  const handleSave = async (postId: string) => {
    await supabase.rpc('toggle_save_community_post', { p_post_id: postId });
    fetchPosts();
  };

  if (role === null) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Shield size={48} className="mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Topluluk Erişimi Yok</h2>
        <p className="text-gray-500">Topluluk yalnızca ebeveyn ve terapist hesapları içindir.</p>
      </div>
    );
  }

  const title = role === 'parent' ? 'Ebeveyn Topluluğu' : 'Terapist Topluluğu';
  const postTypes: CommunityPostType[] = role === 'parent'
    ? ['text', 'progress', 'question', 'therapy_tip']
    : ['text', 'therapy_tip', 'exercise_share', 'question'];

  const PostCard = ({ post }: { post: PostRow }) => {
    const totalReactions = Object.values(post.reactions_summary).reduce((a, b) => a + (b ?? 0), 0);
    const topicLabel = topics.find((t) => t.id === post.topic)?.label;

    return (
      <div className="card hover:shadow-md transition-shadow">
        {post.is_pinned && (
          <div className="flex items-center gap-1 text-primary text-xs font-bold mb-2">
            <Pin size={12} /> Sabitlenmiş
          </div>
        )}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center">
            <span className="text-primary font-bold">{post.author_name[0]}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{post.author_name}</p>
            <p className="text-xs text-gray-400">
              {new Date(post.created_at).toLocaleDateString('tr-TR')} · {POST_TYPE_LABELS[post.post_type as CommunityPostType] ?? 'Paylaşım'}
            </p>
          </div>
        </div>
        {topicLabel && (
          <span className="inline-block text-xs font-semibold bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full mb-2">
            {topicLabel}
          </span>
        )}
        <h4 className="font-bold text-gray-900 mb-1">{post.title}</h4>
        <p className="text-sm text-gray-600 line-clamp-3 mb-3">{post.content}</p>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.map((t) => (
              <span key={t} className="text-xs text-primary font-semibold">#{t}</span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-4 pt-3 border-t border-gray-50">
          <button onClick={() => handleReaction(post.id)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary">
            <Heart size={14} /> {totalReactions || post.likes_count}
          </button>
          <span className="flex items-center gap-1 text-sm text-gray-400">
            <MessageSquare size={14} /> {post.comments_count}
          </span>
          <button onClick={() => handleSave(post.id)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary ml-auto">
            <Bookmark size={14} /> {post.saves_count}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500 mt-1">Güvenli destek alanı — sosyal medya değil</p>
      </div>

      <div className="bg-primary-50 rounded-xl px-4 py-3 mb-4 flex items-center gap-2 text-sm text-primary font-medium">
        <Shield size={16} />
        {COMMUNITY_SAFETY_RULES[0]}
      </div>

      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchPosts()}
            className="input pl-9"
            placeholder="Anahtar kelime veya etiket ara…"
          />
        </div>
        <button
          onClick={() => setShowSaved(!showSaved)}
          className={`px-3 py-2 rounded-lg border ${showSaved ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200'}`}
        >
          <Bookmark size={16} />
        </button>
        <button onClick={() => setShowNewPost(true)} className="btn-primary flex items-center gap-2 shrink-0">
          <Plus size={18} /> Paylaş
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        <button
          onClick={() => setTopic(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${!topic ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          Tümü
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => setTopic(t.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${topic === t.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {pinnedPosts.length > 0 && !showSaved && (
        <div className="mb-4">
          <p className="text-xs font-bold text-primary mb-2 flex items-center gap-1"><Pin size={12} /> Sabitlenmiş</p>
          <div className="space-y-3">
            {pinnedPosts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => <PostCard key={post.id} post={post} />)}
        {posts.length === 0 && pinnedPosts.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <MessageSquare size={40} className="mx-auto mb-3 opacity-30" />
            <p>{showSaved ? 'Kayıtlı paylaşım yok' : 'Henüz paylaşım yok. İlk destek paylaşımını siz yapın!'}</p>
          </div>
        )}
      </div>

      {showNewPost && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowNewPost(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Paylaşım Oluştur</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {postTypes.map((pt) => (
                <button
                  key={pt}
                  onClick={() => setNewPostType(pt)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${newPostType === pt ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {POST_TYPE_LABELS[pt]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mb-4 max-h-24 overflow-y-auto">
              {topics.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setNewTopic(newTopic === t.id ? null : t.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${newTopic === t.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="input" placeholder="Başlık" />
              <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} className="input h-32 resize-none" placeholder="Deneyiminizi paylaşın…" />
            </div>
            <p className="text-xs text-orange-600 bg-orange-50 rounded-lg p-2 mt-3">Çocuk profili veya kişisel veri paylaşmayın.</p>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowNewPost(false)} className="btn-secondary flex-1">İptal</button>
              <button onClick={handleCreatePost} className="btn-primary flex-1 flex items-center justify-center gap-2">
                <Send size={16} /> Paylaş
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
