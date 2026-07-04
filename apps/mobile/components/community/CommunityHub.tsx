import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, SafeAreaView, Pressable, TextInput, ScrollView,
  StyleSheet, ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  COMMUNITY_SAFETY_RULES,
  getTopicsForType,
  type CommunityType,
  type CommunityReportReason,
} from '@logora/shared/community';
import { useCommunityStore } from '../../stores/communityStore';
import { PostCard } from './PostCard';
import { CreatePostModal } from './CreatePostModal';
import { ReportModal } from './ReportModal';
import { COMMUNITY_THEME } from './theme';

interface CommunityHubProps {
  communityType: CommunityType;
  title: string;
  subtitle: string;
  detailRoute: string;
}

export function CommunityHub({ communityType, title, subtitle, detailRoute }: CommunityHubProps) {
  const router = useRouter();
  const {
    posts,
    pinnedPosts,
    isLoading,
    error,
    activeTopic,
    searchQuery,
    fetchPosts,
    createPost,
    toggleReaction,
    toggleSave,
    reportContent,
    initForRole,
  } = useCommunityStore();

  const [showCreate, setShowCreate] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [search, setSearch] = useState('');
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const topics = getTopicsForType(communityType);

  useEffect(() => {
    const role = communityType === 'parent' ? 'parent' : 'therapist';
    initForRole(role);
    fetchPosts({ type: communityType });
  }, [communityType]);

  useEffect(() => {
    if (showSaved) {
      reload({ topic: activeTopic, search, saved: true });
    }
  }, [showSaved]);

  const reload = useCallback(async (opts?: { topic?: string | null; search?: string; saved?: boolean }) => {
    await fetchPosts({ ...opts, type: communityType });
  }, [fetchPosts, communityType]);

  const onRefresh = async () => {
    setRefreshing(true);
    await reload({ topic: activeTopic, search: searchQuery, saved: showSaved });
    setRefreshing(false);
  };

  const handleSearch = () => {
    reload({ search, topic: activeTopic, saved: showSaved });
  };

  const handleTopic = (topicId: string | null) => {
    reload({ topic: topicId, search, saved: showSaved });
  };

  const handleReport = async (reason: CommunityReportReason) => {
    if (!reportTarget) return;
    await reportContent('post', reportTarget, reason);
    setReportTarget(null);
  };

  const listData = showSaved
    ? posts
    : [...pinnedPosts, ...posts];

  const openPost = (postId: string) => {
    if (communityType === 'therapist') {
      router.push({
        pathname: '/(therapist)/community-post',
        params: { id: postId },
      });
      return;
    }
    router.push({
      pathname: '/(parent)/community-post',
      params: { id: postId },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Pressable onPress={() => setShowSaved(!showSaved)} style={styles.savedBtn}>
          <Ionicons
            name={showSaved ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={showSaved ? COMMUNITY_THEME.primary : COMMUNITY_THEME.textMuted}
          />
        </Pressable>
      </View>

      <View style={styles.safetyBanner}>
        <Ionicons name="shield-checkmark" size={16} color={COMMUNITY_THEME.primary} />
        <Text style={styles.safetyText} numberOfLines={1}>{COMMUNITY_SAFETY_RULES[0]}</Text>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={COMMUNITY_THEME.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          placeholder="Anahtar kelime veya etiket ara…"
          style={styles.searchInput}
          placeholderTextColor={COMMUNITY_THEME.textMuted}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => { setSearch(''); reload({ topic: activeTopic, saved: showSaved }); }}>
            <Ionicons name="close-circle" size={18} color={COMMUNITY_THEME.textMuted} />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.topics} contentContainerStyle={styles.topicsContent}>
        <Pressable
          onPress={() => handleTopic(null)}
          style={[styles.topicPill, !activeTopic && styles.topicPillActive]}
        >
          <Text style={[styles.topicText, !activeTopic && styles.topicTextActive]}>Tümü</Text>
        </Pressable>
        {topics.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => handleTopic(t.id)}
            style={[styles.topicPill, activeTopic === t.id && styles.topicPillActive]}
          >
            <Text style={[styles.topicText, activeTopic === t.id && styles.topicTextActive]}>
              {t.emoji} {t.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => reload({ topic: activeTopic, search, saved: showSaved })}>
            <Text style={styles.errorRetry}>Yeniden dene</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && !refreshing ? (
        <View style={styles.loading}>
          <ActivityIndicator color={COMMUNITY_THEME.primary} />
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() => openPost(item.id)}
              onReact={() => { toggleReaction(item.id, 'like').catch(() => {}); }}
              onSave={() => { toggleSave(item.id).catch(() => {}); }}
              onReport={() => setReportTarget(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COMMUNITY_THEME.primary} />}
          ListHeaderComponent={
            pinnedPosts.length > 0 && !showSaved ? (
              <View style={styles.pinnedHeader}>
                <Ionicons name="pin" size={14} color={COMMUNITY_THEME.primary} />
                <Text style={styles.pinnedLabel}>Sabitlenmiş</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🤝</Text>
              <Text style={styles.emptyTitle}>
                {showSaved ? 'Kayıtlı paylaşım yok' : 'Henüz paylaşım yok'}
              </Text>
              <Text style={styles.emptySub}>
                {showSaved ? 'Beğendiğiniz paylaşımları kaydedin' : 'İlk destek paylaşımını siz yapın'}
              </Text>
            </View>
          }
        />
      )}

      <Pressable onPress={() => setShowCreate(true)} style={styles.fab}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>

      <CreatePostModal
        visible={showCreate}
        communityType={communityType}
        onClose={() => setShowCreate(false)}
        onSubmit={async (input) => {
          try {
            await createPost(input);
          } catch {
            Alert.alert('Paylaşım başarısız', 'Gönderi kaydedilemedi. Bağlantınızı kontrol edin.');
          }
        }}
      />

      <ReportModal
        visible={!!reportTarget}
        onClose={() => setReportTarget(null)}
        onSubmit={handleReport}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COMMUNITY_THEME.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  title: { fontSize: 24, fontWeight: '800', color: COMMUNITY_THEME.text },
  subtitle: { fontSize: 13, color: COMMUNITY_THEME.textMuted, marginTop: 2 },
  savedBtn: { padding: 8 },
  safetyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COMMUNITY_THEME.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  safetyText: { flex: 1, fontSize: 12, color: COMMUNITY_THEME.primary, fontWeight: '600' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COMMUNITY_THEME.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: COMMUNITY_THEME.text },
  topics: { maxHeight: 48, marginTop: 12 },
  topicsContent: { paddingHorizontal: 16, gap: 8 },
  topicPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COMMUNITY_THEME.border,
    marginRight: 8,
  },
  topicPillActive: { backgroundColor: COMMUNITY_THEME.primaryLight, borderColor: COMMUNITY_THEME.primary },
  topicText: { fontSize: 12, fontWeight: '600', color: COMMUNITY_THEME.textSecondary },
  topicTextActive: { color: COMMUNITY_THEME.primary },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: { fontSize: 12, color: '#B91C1C' },
  errorRetry: { fontSize: 12, fontWeight: '700', color: COMMUNITY_THEME.primary, marginTop: 6 },
  list: { padding: 16, paddingBottom: 100 },
  pinnedHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  pinnedLabel: { fontSize: 12, fontWeight: '700', color: COMMUNITY_THEME.primary },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COMMUNITY_THEME.text },
  emptySub: { fontSize: 13, color: COMMUNITY_THEME.textMuted, marginTop: 4, textAlign: 'center' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COMMUNITY_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...COMMUNITY_THEME.shadow,
  },
});
