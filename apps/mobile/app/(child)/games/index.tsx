import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { REFERENCE_GAMES } from '../../../lib/kids/referenceGames';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useSubscriptionStore } from '../../../stores/subscriptionStore';
import { PaywallSheet } from '../../../components/billing/PaywallSheet';
import { ChildTopBar } from '../../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../../components/kids/ui/ChildDesignSystem';

const COLS = 4;
const GAP = 8;
const H_PAD = 12;

export default function GamesHubScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { isGameUnlocked } = useKidsProgressStore();
  const { unlockedBadges, stats } = useRewardStore();
  const { canAccessGame, load: loadSubscription } = useSubscriptionStore();
  const [paywallOpen, setPaywallOpen] = useState(false);
  const level = activeChild?.level ?? 1;
  const coins = activeChild?.coins ?? 230;

  const screenW = Dimensions.get('window').width - 168 - H_PAD * 2;
  const cardW = (screenW - GAP * (COLS - 1)) / COLS;

  useEffect(() => { loadSubscription(); }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />

      <LinearGradient colors={[CHILD_UI.purple, CHILD_UI.purpleDark]} style={styles.header}>
        <Text style={styles.headerLogo}>🦁</Text>
        <Text style={styles.headerTitle}>LOGORA – MİNİ OYUNLAR</Text>
        <Text style={styles.headerSub}>Tüm Oyunlar Tek Ekranda</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.gridWrap}>
        <View style={styles.grid}>
          {REFERENCE_GAMES.map((game, index) => {
            const unlocked = isGameUnlocked(game.engineGameId as any, level);
            const premiumLocked = !canAccessGame(game.engineGameId, index);

            return (
              <Pressable
                key={game.id}
                onPress={() => {
                  if (premiumLocked) { setPaywallOpen(true); return; }
                  if (unlocked) router.push(game.engineRoute as any);
                }}
                style={[styles.card, { width: cardW, borderColor: game.color }]}
              >
                <View style={[styles.cardHeader, { backgroundColor: game.color }]}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{game.title}</Text>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardMeta}>
                    <Text style={styles.metaCoin}>🪙 120</Text>
                    <Text style={styles.metaStar}>⭐ 2/10</Text>
                  </View>
                  <Text style={styles.cardEmoji}>{game.emoji}</Text>
                  <Text style={styles.cardInstruction} numberOfLines={2}>{game.instruction}</Text>
                  {premiumLocked ? (
                    <Ionicons name="diamond" size={14} color={CHILD_UI.purple} style={styles.lockIcon} />
                  ) : !unlocked ? (
                    <Ionicons name="lock-closed" size={14} color={CHILD_UI.textMuted} style={styles.lockIcon} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <PaywallSheet visible={paywallOpen} onClose={() => setPaywallOpen(false)} suggestedTier="family_plan" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#E0F2FE' },
  header: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 12 },
  headerLogo: { fontSize: 36, marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
  headerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  scroll: { flex: 1 },
  gridWrap: { padding: H_PAD, paddingBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    marginBottom: 4,
    ...CHILD_UI.cardShadow,
  },
  cardHeader: { paddingVertical: 6, paddingHorizontal: 6 },
  cardTitle: { color: '#fff', fontSize: 9, fontWeight: '800', textAlign: 'center' },
  cardBody: { padding: 6, minHeight: 100, alignItems: 'center' },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 4 },
  metaCoin: { fontSize: 8, fontWeight: '700', color: CHILD_UI.textMuted },
  metaStar: { fontSize: 8, fontWeight: '700', color: CHILD_UI.textMuted },
  cardEmoji: { fontSize: 28, marginVertical: 4 },
  cardInstruction: { fontSize: 7, color: CHILD_UI.textSecondary, textAlign: 'center', fontWeight: '600', lineHeight: 10 },
  lockIcon: { position: 'absolute', top: 4, right: 4 },
});
