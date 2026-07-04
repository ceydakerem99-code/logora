import { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import {
  POST_TYPE_LABELS,
  getTopicsForType,
  type CommunityType,
  type CommunityPostType,
} from '@logora/shared/community';
import { COMMUNITY_THEME } from './theme';

interface CreatePostModalProps {
  visible: boolean;
  communityType: CommunityType;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    content: string;
    post_type: CommunityPostType;
    topic?: string;
    tags?: string[];
  }) => Promise<void>;
}

const PARENT_POST_TYPES: CommunityPostType[] = ['text', 'image', 'progress', 'question', 'therapy_tip'];
const THERAPIST_POST_TYPES: CommunityPostType[] = ['text', 'image', 'therapy_tip', 'exercise_share', 'question'];

export function CreatePostModal({ visible, communityType, onClose, onSubmit }: CreatePostModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<CommunityPostType>('text');
  const [topic, setTopic] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const topics = getTopicsForType(communityType);
  const postTypes = communityType === 'parent' ? PARENT_POST_TYPES : THERAPIST_POST_TYPES;

  const reset = () => {
    setTitle('');
    setContent('');
    setPostType('text');
    setTopic(null);
    setTagsInput('');
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean)
        .slice(0, 5);
      await onSubmit({ title: title.trim(), content: content.trim(), post_type: postType, topic: topic ?? undefined, tags });
      reset();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
          <View style={styles.header}>
            <Pressable onPress={onClose}>
              <Text style={styles.cancel}>İptal</Text>
            </Pressable>
            <Text style={styles.headerTitle}>Paylaşım Oluştur</Text>
            <Pressable onPress={handleSubmit} disabled={submitting || !title.trim() || !content.trim()}>
              <Text style={[styles.submit, (!title.trim() || !content.trim()) && styles.submitDisabled]}>Paylaş</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Tür</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
              {postTypes.map((pt) => (
                <Pressable
                  key={pt}
                  onPress={() => setPostType(pt)}
                  style={[styles.pill, postType === pt && styles.pillActive]}
                >
                  <Text style={[styles.pillText, postType === pt && styles.pillTextActive]}>
                    {POST_TYPE_LABELS[pt]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.label}>Konu</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
              {topics.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setTopic(topic === t.id ? null : t.id)}
                  style={[styles.pill, topic === t.id && styles.pillActive]}
                >
                  <Text style={[styles.pillText, topic === t.id && styles.pillTextActive]}>
                    {t.emoji} {t.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Başlık"
              style={styles.titleInput}
              placeholderTextColor={COMMUNITY_THEME.textMuted}
            />
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Deneyiminizi, sorunuzu veya ipucunuzu paylaşın…"
              style={styles.contentInput}
              multiline
              textAlignVertical="top"
              placeholderTextColor={COMMUNITY_THEME.textMuted}
            />
            <TextInput
              value={tagsInput}
              onChangeText={setTagsInput}
              placeholder="Etiketler (virgülle ayırın)"
              style={styles.tagsInput}
              placeholderTextColor={COMMUNITY_THEME.textMuted}
            />

            <View style={styles.safetyNote}>
              <Text style={styles.safetyText}>
                Çocuk profili veya kişisel veri paylaşmayın. Bu güvenli bir destek alanıdır.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COMMUNITY_THEME.border,
  },
  cancel: { color: COMMUNITY_THEME.textMuted, fontWeight: '600' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COMMUNITY_THEME.text },
  submit: { color: COMMUNITY_THEME.primary, fontWeight: '800' },
  submitDisabled: { opacity: 0.4 },
  body: { flex: 1, padding: 20 },
  label: { fontSize: 12, fontWeight: '700', color: COMMUNITY_THEME.textMuted, marginBottom: 8, marginTop: 8 },
  pillRow: { marginBottom: 12 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COMMUNITY_THEME.safe,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COMMUNITY_THEME.border,
  },
  pillActive: { backgroundColor: COMMUNITY_THEME.primaryLight, borderColor: COMMUNITY_THEME.primary },
  pillText: { fontSize: 12, fontWeight: '600', color: COMMUNITY_THEME.textSecondary },
  pillTextActive: { color: COMMUNITY_THEME.primary },
  titleInput: { fontSize: 20, fontWeight: '800', color: COMMUNITY_THEME.text, marginBottom: 12 },
  contentInput: { fontSize: 15, color: COMMUNITY_THEME.text, lineHeight: 22, minHeight: 140 },
  tagsInput: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COMMUNITY_THEME.safe,
    fontSize: 14,
    color: COMMUNITY_THEME.text,
  },
  safetyNote: {
    marginTop: 20,
    padding: 12,
    backgroundColor: COMMUNITY_THEME.warmBg,
    borderRadius: 12,
  },
  safetyText: { fontSize: 12, color: COMMUNITY_THEME.warmText, lineHeight: 18 },
});
