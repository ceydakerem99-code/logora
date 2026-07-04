import type { CommunityPostView } from '../../stores/communityStore';

/** Offline demo posts for therapist community when Supabase is empty or unreachable. */
export function getDemoTherapistCommunityPosts(): CommunityPostView[] {
  const now = Date.now();
  return [
    {
      id: 'demo-therapist-post-1',
      user_id: 'demo-therapist',
      title: 'R sesi için ev ödevi rutini',
      content:
        'Danışanlara günde 5 dakikalık tekrar + görsel ipucu kartları öneriyorum. Özellikle kelime başında /r/ için ayna çalışması motivasyonu artırıyor.',
      community_type: 'therapist',
      post_type: 'therapy_tip',
      topic: 'clinical_tips',
      tags: ['artikülasyon', 'ev-ödevi'],
      image_url: null,
      exercise_id: null,
      likes_count: 12,
      comments_count: 3,
      saves_count: 5,
      is_pinned: true,
      reactions_summary: { like: 12, helpful: 4 },
      created_at: new Date(now - 2 * 86400000).toISOString(),
      author: { full_name: 'Dr. Ayşe K.', avatar_url: null, role: 'therapist' },
      author_badges: ['verified_therapist'],
      user_reactions: [],
      is_saved: false,
    },
    {
      id: 'demo-therapist-post-2',
      user_id: 'demo-therapist-2',
      title: 'Vaka tartışması: 7 yaş artikülasyon',
      content:
        'Anonim vaka: 7 yaş, /s/ ve /r/ karışımı. Haftada 3 kısa seans + ebeveyn modellemesi ile 6. haftada belirgin iyileşme. Sizin deneyiminiz?',
      community_type: 'therapist',
      post_type: 'question',
      topic: 'case_discussion',
      tags: ['vaka', 'fonem'],
      image_url: null,
      exercise_id: null,
      likes_count: 8,
      comments_count: 6,
      saves_count: 2,
      is_pinned: false,
      reactions_summary: { like: 8, support: 3 },
      created_at: new Date(now - 5 * 86400000).toISOString(),
      author: { full_name: 'Uzm. Mehmet T.', avatar_url: null, role: 'therapist' },
      author_badges: ['clinical_contributor'],
      user_reactions: [],
      is_saved: false,
    },
    {
      id: 'demo-therapist-post-3',
      user_id: 'demo-therapist-3',
      title: 'Akıcılık için nefes egzersizi paylaşımı',
      content:
        'Kısa nefes-diyafram protokolünü uygulama içi pacing egzersiziyle birleştiriyorum. Danışanlar evde 2 dakikalık kayıt gönderiyor.',
      community_type: 'therapist',
      post_type: 'exercise_share',
      topic: 'fluency_techniques',
      tags: ['akıcılık', 'nefes'],
      image_url: null,
      exercise_id: null,
      likes_count: 15,
      comments_count: 2,
      saves_count: 9,
      is_pinned: false,
      reactions_summary: { like: 15, helpful: 7 },
      created_at: new Date(now - 8 * 86400000).toISOString(),
      author: { full_name: 'Uzm. Elif S.', avatar_url: null, role: 'therapist' },
      author_badges: ['helpful_member'],
      user_reactions: [],
      is_saved: false,
    },
  ];
}

export function getDemoTherapistPostById(postId: string): CommunityPostView | null {
  return getDemoTherapistCommunityPosts().find((p) => p.id === postId) ?? null;
}

export function isDemoCommunityPostId(postId: string): boolean {
  return postId.startsWith('demo-therapist-post-');
}
