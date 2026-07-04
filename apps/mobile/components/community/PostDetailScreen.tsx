import { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  POST_TYPE_LABELS,
  REACTION_LABELS,
  type CommunityReactionType,
  type CommunityReportReason,
  type CommunityPostType,
} from '@logora/shared/community';
import { useCommunityStore } from '../../stores/communityStore';
import { AuthorBadges } from './AuthorBadges';
import { ReactionPicker } from './ReactionPicker';
import { ReportModal } from './ReportModal';
import { COMMUNITY_THEME } from './theme';

export function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    currentPost,
    comments,
    fetchPost,
    fetchComments,
    addComment,
    toggleReaction,
    toggleSave,
    reportContent,
  } = useCommunityStore();

  const [commentText, setCommentText] = useState('');
  const [showReactions, setShowReactions] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([fetchPost(id), fetchComments(id)]).finally(() => setLoading(false));
  }, [id]);

  if (loading || !currentPost) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <ActivityIndicator color={COMMUNITY_THEME.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const post = currentPost;
  const totalReactions = Object.values(post.reactions_summary ?? {}).reduce((a, b) => a + (b ?? 0), 0);

  const handleComment = async () => {
    if (!commentText.trim() || !id) return;
    setSubmitting(true);
    try {
      await addComment(id, commentText.trim());
      setCommentText('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReaction = async (reaction: CommunityReactionType) => {
    await toggleReaction(post.id, reaction);
  };

  const handleReport = async (reason: CommunityReportReason) => {
    await reportContent('post', post.id, reason);
    setShowReport(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={COMMUNITY_THEME.text} />
        </Pressable>
        <Pressable onPress={() => setShowReport(true)} hitSlop={8}>
          <Ionicons name="flag-outline" size={20} color={COMMUNITY_THEME.textMuted} />
        </Pressable>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {post.is_pinned && (
            <View style={styles.pinnedRow}>
              <Ionicons name="pin" size={14} color={COMMUNITY_THEME.primary} />
              <Text style={styles.pinnedText}>Sabitlenmiş paylaşım</Text>
            </View>
          )}

          <View style={styles.authorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{post.author?.full_name?.[0] ?? '?'}</Text>
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{post.author?.full_name ?? 'Üye'}</Text>
              <AuthorBadges badges={post.author_badges ?? []} />
              <Text style={styles.meta}>
                {new Date(post.created_at).toLocaleDateString('tr-TR')} ·{' '}
                {POST_TYPE_LABELS[post.post_type as CommunityPostType] ?? 'Paylaşım'}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.content}>{post.content}</Text>

          {post.tags?.length > 0 && (
            <View style={styles.tags}>
              {post.tags.map((t) => (
                <Text key={t} style={styles.tag}>#{t}</Text>
              ))}
            </View>
          )}

          <View style={styles.actions}>
            <Pressable onPress={() => setShowReactions(true)} style={styles.actionBtn}>
              <Text style={styles.actionEmoji}>❤️</Text>
              <Text style={styles.actionCount}>{totalReactions || post.likes_count}</Text>
            </Pressable>
            <Pressable onPress={() => toggleSave(post.id)} style={styles.actionBtn}>
              <Ionicons
                name={post.is_saved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={post.is_saved ? COMMUNITY_THEME.primary : COMMUNITY_THEME.textMuted}
              />
              <Text style={styles.actionCount}>{post.saves_count}</Text>
            </Pressable>
            <View style={styles.reactionSummary}>
              {(Object.keys(REACTION_LABELS) as CommunityReactionType[]).map((r) => {
                const count = post.reactions_summary?.[r] ?? 0;
                if (!count) return null;
                return (
                  <Text key={r} style={styles.reactionChip}>
                    {REACTION_LABELS[r].emoji} {count}
                  </Text>
                );
              })}
            </View>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>Yanıtlar ({comments.length})</Text>
            {comments.map((c) => (
              <View key={c.id} style={styles.comment}>
                <View style={styles.commentAvatar}>
                  <Text style={styles.commentAvatarText}>{c.author?.full_name?.[0] ?? '?'}</Text>
                </View>
                <View style={styles.commentBody}>
                  <Text style={styles.commentAuthor}>{c.author?.full_name ?? 'Üye'}</Text>
                  <Text style={styles.commentContent}>{c.content}</Text>
                  <Text style={styles.commentTime}>
                    {new Date(c.created_at).toLocaleDateString('tr-TR')}
                  </Text>
                </View>
              </View>
            ))}
            {comments.length === 0 && (
              <Text style={styles.noComments}>Henüz yanıt yok. İlk destekleyici yorumu siz yazın.</Text>
            )}
          </View>
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Destekleyici bir yanıt yazın…"
            style={styles.composerInput}
            placeholderTextColor={COMMUNITY_THEME.textMuted}
            multiline
          />
          <Pressable
            onPress={handleComment}
            disabled={submitting || !commentText.trim()}
            style={[styles.sendBtn, !commentText.trim() && styles.sendDisabled]}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ReactionPicker
        visible={showReactions}
        onClose={() => setShowReactions(false)}
        onSelect={handleReaction}
        activeReactions={post.user_reactions}
      />

      <ReportModal visible={showReport} onClose={() => setShowReport(false)} onSubmit={handleReport} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COMMUNITY_THEME.bg },
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COMMUNITY_THEME.border,
  },
  scroll: { padding: 20, paddingBottom: 24 },
  pinnedRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  pinnedText: { fontSize: 12, fontWeight: '700', color: COMMUNITY_THEME.primary },
  authorRow: { flexDirection: 'row', marginBottom: 16 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COMMUNITY_THEME.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: COMMUNITY_THEME.primary },
  authorInfo: { flex: 1 },
  authorName: { fontSize: 16, fontWeight: '700', color: COMMUNITY_THEME.text },
  meta: { fontSize: 12, color: COMMUNITY_THEME.textMuted, marginTop: 2 },
  title: { fontSize: 22, fontWeight: '800', color: COMMUNITY_THEME.text, marginBottom: 10 },
  content: { fontSize: 16, color: COMMUNITY_THEME.textSecondary, lineHeight: 24 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  tag: { fontSize: 13, color: COMMUNITY_THEME.primary, fontWeight: '600' },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COMMUNITY_THEME.border,
    flexWrap: 'wrap',
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionEmoji: { fontSize: 18 },
  actionCount: { fontSize: 14, fontWeight: '600', color: COMMUNITY_THEME.textMuted },
  reactionSummary: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginLeft: 'auto' },
  reactionChip: { fontSize: 12, color: COMMUNITY_THEME.textSecondary },
  commentsSection: { marginTop: 24 },
  commentsTitle: { fontSize: 16, fontWeight: '800', color: COMMUNITY_THEME.text, marginBottom: 12 },
  comment: { flexDirection: 'row', marginBottom: 16 },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COMMUNITY_THEME.safe,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  commentAvatarText: { fontSize: 14, fontWeight: '700', color: COMMUNITY_THEME.textSecondary },
  commentBody: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: COMMUNITY_THEME.border },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: COMMUNITY_THEME.text, marginBottom: 4 },
  commentContent: { fontSize: 14, color: COMMUNITY_THEME.textSecondary, lineHeight: 20 },
  commentTime: { fontSize: 11, color: COMMUNITY_THEME.textMuted, marginTop: 6 },
  noComments: { fontSize: 14, color: COMMUNITY_THEME.textMuted, fontStyle: 'italic' },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: COMMUNITY_THEME.border,
    gap: 10,
  },
  composerInput: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COMMUNITY_THEME.safe,
    borderRadius: 20,
    fontSize: 14,
    color: COMMUNITY_THEME.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COMMUNITY_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
});
