import { useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChildStore } from '../../stores/childStore';
import { useVoiceHistoryStore } from '../../stores/voiceHistoryStore';
import { VoiceHistoryTimeline } from '../../components/parent/VoiceHistoryTimeline';

export default function VoiceHistoryScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { loadForChild, getEntries } = useVoiceHistoryStore();

  useEffect(() => {
    if (activeChild) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  if (!activeChild) return null;
  const entries = getEntries(activeChild.id);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>Ses Kayıtları</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.subtitle}>{activeChild.full_name} — zaman çizelgesi</Text>
        <VoiceHistoryTimeline entries={entries} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280', marginBottom: 16 },
});
