import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { useVoiceHistoryStore } from '../../stores/voiceHistoryStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

type Filter = 'all' | 'exercises' | 'games';

export default function VoiceArchiveScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const { loadForChild, getEntries } = useVoiceHistoryStore();
  const coins = activeChild?.coins ?? 230;

  useEffect(() => {
    if (activeChild?.id) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  const entries = activeChild ? getEntries(activeChild.id) : [];
  const filtered = entries;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Ses Kayıt Arşivi</Text>

      <View style={styles.tabs}>
        {(['all', 'exercises', 'games'] as Filter[]).map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.tab, filter === f && styles.tabActive]}>
            <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>
              {f === 'all' ? 'Tümü' : f === 'exercises' ? 'Egzersizler' : 'Oyunlar'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {filtered.map((e) => (
          <View key={e.id} style={styles.row}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>{e.expectedText}</Text>
              <Text style={styles.rowMeta}>
                {new Date(e.timestamp).toLocaleDateString('tr-TR')} · Puan: {e.overallScore}
              </Text>
            </View>
            <Pressable style={styles.playBtn}>
              <Text style={styles.playIcon}>▶</Text>
            </Pressable>
          </View>
        ))}
        {!filtered.length && (
          <Text style={styles.empty}>Henüz kayıt yok. Egzersiz yapınca burada görünür!</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  tabs: { flexDirection: 'row', margin: 16, gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: CHILD_UI.bgSoft },
  tabActive: { backgroundColor: CHILD_UI.purple },
  tabText: { fontWeight: '700', fontSize: 12, color: CHILD_UI.textMuted },
  tabTextActive: { color: '#fff' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: CHILD_UI.border,
  },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '800', color: CHILD_UI.text },
  rowMeta: { fontSize: 11, color: CHILD_UI.textMuted, marginTop: 4 },
  playBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: CHILD_UI.purpleLight, alignItems: 'center', justifyContent: 'center' },
  playIcon: { color: CHILD_UI.purple, fontSize: 14 },
  empty: { textAlign: 'center', color: CHILD_UI.textMuted, marginTop: 40, fontWeight: '600' },
});
