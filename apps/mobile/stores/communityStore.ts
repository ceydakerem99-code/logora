import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Profile } from '@logora/shared/types/database';
import type {
  CommunityType,
  CommunityPostType,
  CommunityReactionType,
  CommunityReportReason,
  CommunityBadgeType,
} from '@logora/shared/community';
import { getDemoTherapistCommunityPosts, getDemoTherapistPostById, isDemoCommunityPostId } from '../lib/community/demoPosts';

export interface CommunityPostView {
  id: string;
  user_id: string;
  title: string;
  content: string;
  community_type: CommunityType;
  post_type: CommunityPostType;
  topic: string | null;
  tags: string[];
  image_url: string | null;
  exercise_id: string | null;
  likes_count: number;
  comments_count: number;
  saves_count: number;
  is_pinned: boolean;
  reactions_summary: Record<string, number>;
  created_at: string;
  author?: Pick<Profile, 'full_name' | 'avatar_url' | 'role'>;
  author_badges?: CommunityBadgeType[];
  user_reactions?: CommunityReactionType[];
  is_saved?: boolean;
}

export interface CommunityCommentView {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author?: Pick<Profile, 'full_name' | 'avatar_url'>;
}

interface CommunityState {
  communityType: CommunityType | null;
  posts: CommunityPostView[];
  pinnedPosts: CommunityPostView[];
  savedPosts: CommunityPostView[];
  currentPost: CommunityPostView | null;
  comments: CommunityCommentView[];
  activeTopic: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  initForRole: (role: string) => void;
  fetchPosts: (opts?: { topic?: string | null; search?: string; saved?: boolean; type?: CommunityType }) => Promise<void>;
  fetchPost: (postId: string) => Promise<void>;
  createPost: (input: {
    title: string;
    content: string;
    post_type?: CommunityPostType;
    topic?: string;
    tags?: string[];
    image_url?: string;
    exercise_id?: string;
  }) => Promise<void>;
  fetchComments: (postId: string) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
  toggleReaction: (postId: string, reaction?: CommunityReactionType) => Promise<void>;
  toggleSave: (postId: string) => Promise<void>;
  reportContent: (targetType: 'post' | 'comment', targetId: string, reason: CommunityReportReason, details?: string) => Promise<void>;
  fetchUserBadges: (userId: string) => Promise<CommunityBadgeType[]>;
}

async function enrichPosts(rows: any[], userId?: string): Promise<CommunityPostView[]> {
  if (!rows.length) return [];

  const postIds = rows.map((r) => r.id);
  const userIds = [...new Set(rows.map((r) => r.user_id))];

  const [reactionsRes, savesRes, badgesRes] = await Promise.all([
    userId
      ? supabase.from('community_reactions').select('post_id, reaction_type').eq('user_id', userId).in('post_id', postIds)
      : Promise.resolve({ data: [] }),
    userId
      ? supabase.from('community_saved_posts').select('post_id').eq('user_id', userId).in('post_id', postIds)
      : Promise.resolve({ data: [] }),
    supabase.from('community_badges').select('user_id, badge_type').in('user_id', userIds),
  ]);

  const userReactions = new Map<string, CommunityReactionType[]>();
  (reactionsRes.data ?? []).forEach((r: any) => {
    const list = userReactions.get(r.post_id) ?? [];
    list.push(r.reaction_type);
    userReactions.set(r.post_id, list);
  });

  const savedSet = new Set((savesRes.data ?? []).map((s: any) => s.post_id));
  const badgesByUser = new Map<string, CommunityBadgeType[]>();
  (badgesRes.data ?? []).forEach((b: any) => {
    const list = badgesByUser.get(b.user_id) ?? [];
    list.push(b.badge_type);
    badgesByUser.set(b.user_id, list);
  });

  return rows.map((p) => ({
    ...p,
    tags: p.tags ?? [],
    reactions_summary: p.reactions_summary ?? {},
    author: p.profiles ?? p.author,
    author_badges: badgesByUser.get(p.user_id) ?? [],
    user_reactions: userReactions.get(p.id) ?? [],
    is_saved: savedSet.has(p.id),
  }));
}

async function safeRpc(name: string) {
  try {
    const result = supabase.rpc(name);
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      await result;
    }
  } catch {
    /* RPC optional — ignore if migration not applied */
  }
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
  communityType: null,
  posts: [],
  pinnedPosts: [],
  savedPosts: [],
  currentPost: null,
  comments: [],
  activeTopic: null,
  searchQuery: '',
  isLoading: false,
  error: null,

  initForRole: (role) => {
    const type: CommunityType | null =
      role === 'parent' ? 'parent' : role === 'therapist' ? 'therapist' : null;
    set({
      communityType: type,
      posts: [],
      pinnedPosts: [],
      savedPosts: [],
      activeTopic: null,
      searchQuery: '',
      error: null,
    });

    if (type === 'parent') {
      void safeRpc('award_parent_community_badges');
    } else if (type === 'therapist') {
      void safeRpc('award_therapist_community_badges');
    }
  },

  fetchPosts: async (opts) => {
    const communityType = opts?.type ?? get().communityType;
    if (!communityType) {
      set({ isLoading: false });
      return;
    }

    if (opts?.type && opts.type !== get().communityType) {
      set({ communityType: opts.type });
    }

    set({ isLoading: true, error: null, activeTopic: opts?.topic ?? get().activeTopic, searchQuery: opts?.search ?? '' });

    const applyDemoFallback = () => {
      if (communityType !== 'therapist') {
        set({ posts: [], pinnedPosts: [], isLoading: false });
        return;
      }
      const demo = getDemoTherapistCommunityPosts();
      set({
        posts: demo.filter((p) => !p.is_pinned),
        pinnedPosts: demo.filter((p) => p.is_pinned),
        isLoading: false,
        error: null,
      });
    };

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (opts?.saved && user) {
        const { data: saved } = await supabase
          .from('community_saved_posts')
          .select('post_id, community_posts(*, profiles!community_posts_user_id_fkey(full_name, avatar_url, role))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50);

        const rows = (saved ?? []).map((s: any) => s.community_posts).filter(Boolean);
        const enriched = await enrichPosts(rows, user.id);
        set({ savedPosts: enriched, posts: enriched, pinnedPosts: [], isLoading: false });
        return;
      }

      if (opts?.search?.trim()) {
        const { data, error } = await supabase.rpc('search_community_posts', {
          p_query: opts.search.trim(),
          p_community_type: communityType,
          p_topic: opts.topic ?? null,
          p_limit: 50,
        });
        if (error) throw error;
        const enriched = await enrichPosts(data ?? [], user?.id);
        if (enriched.length === 0 && communityType === 'therapist') {
          applyDemoFallback();
          return;
        }
        const pinned = enriched.filter((p) => p.is_pinned);
        const rest = enriched.filter((p) => !p.is_pinned);
        set({ posts: rest, pinnedPosts: pinned, isLoading: false });
        return;
      }

      let query = supabase
        .from('community_posts')
        .select('*, profiles!community_posts_user_id_fkey(full_name, avatar_url, role)')
        .eq('community_type', communityType)
        .eq('status', 'active')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(50);

      if (opts?.topic) query = query.eq('topic', opts.topic);

      const { data, error } = await query;
      if (error) throw error;

      const enriched = await enrichPosts(data ?? [], user?.id);
      if (enriched.length === 0 && communityType === 'therapist') {
        applyDemoFallback();
        return;
      }
      set({
        posts: enriched.filter((p) => !p.is_pinned),
        pinnedPosts: enriched.filter((p) => p.is_pinned),
        isLoading: false,
      });
    } catch (e) {
      if (communityType === 'therapist') {
        applyDemoFallback();
        return;
      }
      set({ isLoading: false, error: e instanceof Error ? e.message : 'Yüklenemedi' });
    }
  },

  fetchPost: async (postId) => {
    if (isDemoCommunityPostId(postId)) {
      const demo = getDemoTherapistPostById(postId);
      if (demo) set({ currentPost: demo });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('community_posts')
      .select('*, profiles!community_posts_user_id_fkey(full_name, avatar_url, role)')
      .eq('id', postId)
      .single();

    if (data) {
      const [enriched] = await enrichPosts([data], user?.id);
      set({ currentPost: enriched });
    }
  },

  createPost: async (input) => {
    const { error } = await supabase.rpc('create_community_post', {
      p_title: input.title,
      p_content: input.content,
      p_post_type: input.post_type ?? 'text',
      p_topic: input.topic ?? null,
      p_tags: input.tags ?? [],
      p_image_url: input.image_url ?? null,
      p_exercise_id: input.exercise_id ?? null,
    });
    if (error) throw error;
    await get().fetchPosts({ topic: get().activeTopic, search: get().searchQuery });
  },

  fetchComments: async (postId) => {
    if (isDemoCommunityPostId(postId)) {
      set({ comments: [] });
      return;
    }

    const { data } = await supabase
      .from('comments')
      .select('*, profiles!comments_user_id_fkey(full_name, avatar_url)')
      .eq('post_id', postId)
      .eq('status', 'active')
      .order('created_at');

    set({
      comments: (data ?? []).map((c: any) => ({ ...c, author: c.profiles })),
    });
  },

  addComment: async (postId, content) => {
    if (isDemoCommunityPostId(postId)) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: user.id,
      content,
    });
    if (error) throw error;
    await get().fetchComments(postId);
    await get().fetchPost(postId);
  },

  toggleReaction: async (postId, reaction = 'like') => {
    if (isDemoCommunityPostId(postId)) return;
    const { error } = await supabase.rpc('toggle_community_reaction', {
      p_post_id: postId,
      p_reaction: reaction,
    });
    if (error) throw error;
    await get().fetchPosts({ topic: get().activeTopic, search: get().searchQuery });
    if (get().currentPost?.id === postId) await get().fetchPost(postId);
  },

  toggleSave: async (postId) => {
    if (isDemoCommunityPostId(postId)) return;
    const { error } = await supabase.rpc('toggle_save_community_post', { p_post_id: postId });
    if (error) throw error;
    await get().fetchPosts({ topic: get().activeTopic, search: get().searchQuery });
    if (get().currentPost?.id === postId) await get().fetchPost(postId);
  },

  reportContent: async (targetType, targetId, reason, details) => {
    const { error } = await supabase.rpc('report_community_content', {
      p_target_type: targetType,
      p_target_id: targetId,
      p_reason: reason,
      p_details: details ?? null,
    });
    if (error) throw error;
  },

  fetchUserBadges: async (userId) => {
    const { data } = await supabase
      .from('community_badges')
      .select('badge_type')
      .eq('user_id', userId);
    return (data ?? []).map((b: any) => b.badge_type as CommunityBadgeType);
  },
}));
