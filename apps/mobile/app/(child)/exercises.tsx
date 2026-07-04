import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { KIDS_GAMES } from '../../lib/kids/games';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

export default function ExercisesScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Egzersizler</Text>
      <Text style={styles.sub}>Ses çalışmaların burada</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {KIDS_GAMES.map((game) => (
          <Pressable key={game.id} onPress={() => router.push(game.route as any)} style={styles.card}>
            <Text style={styles.emoji}>{game.emoji}</Text>
            <View style={styles.body}>
              <Text style={styles.cardTitle}>{game.title}</Text>
              <Text style={styles.cardSub}>{game.therapyFocus}</Text>
            </View>
            <View style={styles.startBtn}>
              <Text style={styles.startText}>Başla</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  sub: { fontSize: 13, color: CHILD_UI.textMuted, paddingHorizontal: 16, marginBottom: 12, fontWeight: '600' },
  list: { padding: 16, gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: CHILD_UI.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: CHILD_UI.border,
    ...CHILD_UI.cardShadow,
  },
  emoji: { fontSize: 32, marginRight: 12 },
  body: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: CHILD_UI.text },
  cardSub: { fontSize: 12, color: CHILD_UI.textMuted, marginTop: 2 },
  startBtn: { backgroundColor: CHILD_UI.purple, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  startText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});
