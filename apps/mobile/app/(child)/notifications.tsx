import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

const NOTIFICATIONS = [
  { id: '1', emoji: '🏅', title: 'Yeni rozet kazandın!', body: '7 Gün Serisi rozeti açıldı', time: '2 saat önce' },
  { id: '2', emoji: '✅', title: 'Günlük hedef tamamlandı!', body: '5 egzersizini bitirdin', time: 'Bugün' },
  { id: '3', emoji: '🌍', title: 'Yeni dünya açıldı!', body: 'Deniz Adası keşfedilmeyi bekliyor', time: 'Dün' },
];

export default function NotificationsScreen() {
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Bildirimler</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {NOTIFICATIONS.map((n) => (
          <View key={n.id} style={styles.card}>
            <Text style={styles.emoji}>{n.emoji}</Text>
            <View style={styles.body}>
              <Text style={styles.cardTitle}>{n.title}</Text>
              <Text style={styles.cardBody}>{n.body}</Text>
              <Text style={styles.time}>{n.time}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8, marginBottom: 12 },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: CHILD_UI.radius,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: CHILD_UI.border,
    ...CHILD_UI.cardShadow,
  },
  emoji: { fontSize: 28, marginRight: 12 },
  body: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: CHILD_UI.text },
  cardBody: { fontSize: 13, color: CHILD_UI.textSecondary, marginTop: 2 },
  time: { fontSize: 11, color: CHILD_UI.textMuted, marginTop: 6, fontWeight: '600' },
});
