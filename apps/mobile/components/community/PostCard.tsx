import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { POST_TYPE_LABELS, REACTION_LABELS, type CommunityPostType } from '@logora/shared/community';
import type { CommunityPostView } from '../../stores/communityStore';
import { AuthorBadges } from './AuthorBadges';
import { COMMUNITY_THEME } from './theme';

interface PostCardProps {
  post: CommunityPostView;
  onPress: () => void;
  onReact: () => void;
  onSave: () => void;
  onReport: () => void;
}

export function PostCard({ post, onPress, onReact, onSave, onReport }: PostCardProps) {
  const totalReactions = Object.values(post.reactions_summary ?? {}).reduce((a, b) => a + (b ?? 0), 0);
  const topicLabel = post.topic?.replace(/_/g, ' ');

  return (
    <Pressable onPress={onPress} style={[styles.card, post.is_pinned && styles.pinned]}>
      {post.is_pinned && (
        <View style={styles.pinnedRow}>
          <Ionicons name="pin" size={14} color={COMMUNITY_THEME.primary} />
          <Text style={styles.pinnedText}>Sabitlenmiş</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.author?.full_name?.[0] ?? '?'}</Text>
        </View>
        <View style={styles.headerBody}>
          <Text style={styles.authorName}>{post.author?.full_name ?? 'Üye'}</Text>
          <AuthorBadges badges={post.author_badges ?? []} compact />
          <Text style={styles.meta}>
            {new Date(post.created_at).toLocaleDateString('tr-TR')} · {POST_TYPE_LABELS[post.post_type as CommunityPostType] ?? 'Paylaşım'}
          </Text>
        </View>
        <Pressable onPress={onReport} hitSlop={8}>
          <Ionicons name="flag-outline" size={18} color={COMMUNITY_THEME.textMuted} />
        </Pressable>
      </View>

      {topicLabel && (
        <View style={styles.topicPill}>
          <Text style={styles.topicText}>{topicLabel}</Text>
        </View>
      )}

      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content} numberOfLines={4}>{post.content}</Text>

      {post.tags?.length > 0 && (
        <View style={styles.tags}>
          {post.tags.slice(0, 4).map((t) => (
            <Text key={t} style={styles.tag}>#{t}</Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Pressable onPress={onReact} style={styles.actionBtn}>
          <Text style={styles.actionEmoji}>{REACTION_LABELS.like.emoji}</Text>
          <Text style={styles.actionCount}>{totalReactions || post.likes_count}</Text>
        </Pressable>
        <Pressable onPress={onPress} style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={16} color={COMMUNITY_THEME.textMuted} />
          <Text style={styles.actionCount}>{post.comments_count}</Text>
        </Pressable>
        <Pressable onPress={onSave} style={styles.actionBtn}>
          <Ionicons
            name={post.is_saved ? 'bookmark' : 'bookmark-outline'}
            size={16}
            color={post.is_saved ? COMMUNITY_THEME.primary : COMMUNITY_THEME.textMuted}
          />
          <Text style={styles.actionCount}>{post.saves_count}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COMMUNITY_THEME.border,
    ...COMMUNITY_THEME.shadow,
  },
  pinned: { borderColor: COMMUNITY_THEME.primaryLight, backgroundColor: '#FAFAFF' },
  pinnedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  pinnedText: { fontSize: 11, fontWeight: '700', color: COMMUNITY_THEME.primary },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COMMUNITY_THEME.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: COMMUNITY_THEME.primary },
  headerBody: { flex: 1 },
  authorName: { fontSize: 15, fontWeight: '700', color: COMMUNITY_THEME.text },
  meta: { fontSize: 11, color: COMMUNITY_THEME.textMuted, marginTop: 2 },
  topicPill: {
    alignSelf: 'flex-start',
    backgroundColor: COMMUNITY_THEME.warmBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  topicText: { fontSize: 11, fontWeight: '700', color: COMMUNITY_THEME.warmText, textTransform: 'capitalize' },
  title: { fontSize: 17, fontWeight: '800', color: COMMUNITY_THEME.text, marginBottom: 6 },
  content: { fontSize: 14, color: COMMUNITY_THEME.textSecondary, lineHeight: 21 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { fontSize: 11, color: COMMUNITY_THEME.primary, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 20, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COMMUNITY_THEME.border },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionEmoji: { fontSize: 16 },
  actionCount: { fontSize: 13, color: COMMUNITY_THEME.textMuted, fontWeight: '600' },
});
