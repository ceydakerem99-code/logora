import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { useKidsProgressStore } from '../../stores/kidsProgressStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

type Tab = 'daily' | 'weekly' | 'monthly';

const WEEK_DATA = [
  { label: 'Pzt', value: 65 },
  { label: 'Sal', value: 80 },
  { label: 'Çar', value: 72 },
  { label: 'Per', value: 90 },
  { label: 'Cum', value: 85 },
  { label: 'Cmt', value: 78 },
  { label: 'Paz', value: 82 },
];

export default function ProgressScreen() {
  const [tab, setTab] = useState<Tab>('weekly');
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const { completedWorlds } = useKidsProgressStore();
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>İlerlemem</Text>

      <View style={styles.tabs}>
        {(['daily', 'weekly', 'monthly'] as Tab[]).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'daily' ? 'Günlük' : t === 'weekly' ? 'Haftalık' : 'Aylık'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Bu Haftaki İlerlemen</Text>
          <View style={styles.chart}>
            {WEEK_DATA.map((d) => (
              <View key={d.label} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { height: `${d.value}%` }]} />
                </View>
                <Text style={styles.barLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.gamesCompleted || 24}</Text>
            <Text style={styles.statLabel}>Tamamlanan{'\n'}Egzersiz</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>82</Text>
            <Text style={styles.statLabel}>Ortalama{'\n'}Puan</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.currentStreak || 12} 🔥</Text>
            <Text style={styles.statLabel}>Seri</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  tabs: { flexDirection: 'row', margin: 16, backgroundColor: CHILD_UI.bgSoft, borderRadius: 16, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabActive: { backgroundColor: CHILD_UI.purple },
  tabText: { fontWeight: '700', fontSize: 13, color: CHILD_UI.textMuted },
  tabTextActive: { color: '#fff' },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  chartCard: { backgroundColor: '#fff', borderRadius: CHILD_UI.radius, padding: 16, borderWidth: 1, borderColor: CHILD_UI.border, ...CHILD_UI.cardShadow },
  chartTitle: { fontSize: 16, fontWeight: '800', color: CHILD_UI.text, marginBottom: 16 },
  chart: { flexDirection: 'row', justifyContent: 'space-between', height: 160, alignItems: 'flex-end' },
  barCol: { alignItems: 'center', flex: 1 },
  barTrack: { width: 28, height: 120, backgroundColor: CHILD_UI.bgSoft, borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', backgroundColor: CHILD_UI.purple, borderRadius: 8 },
  barLabel: { fontSize: 10, fontWeight: '700', color: CHILD_UI.textMuted, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  statBox: { flex: 1, backgroundColor: CHILD_UI.purpleLight, borderRadius: CHILD_UI.radius, padding: 14, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '900', color: CHILD_UI.purple },
  statLabel: { fontSize: 10, fontWeight: '700', color: CHILD_UI.textSecondary, textAlign: 'center', marginTop: 4 },
});
