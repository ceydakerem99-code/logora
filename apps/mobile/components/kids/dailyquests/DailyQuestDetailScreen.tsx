import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { MascotType } from '@logora/shared/types/database';
import { useChildStore } from '../../../stores/childStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useMascotStore } from '../../../stores/mascotStore';
import { ChildTopBar } from '../ui/ChildTopBar';
import { CHILD_UI } from '../ui/ChildDesignSystem';
import { DailyQuestBackground } from './DailyQuestBackground';
import { DailyQuestTimerStrip } from './DailyQuestTimerStrip';
import { DailyQuestMascotPanel } from './DailyQuestMascotPanel';
import { DailyQuestCard } from './DailyQuestCard';
import { getMascotQuestReaction, getTimeUntilQuestReset } from './dailyQuestUtils';

export function DailyQuestDetailScreen() {
  const router = useRouter();
  const { activeChild, addCoins, addXP } = useChildStore();
  const {
    dailyQuests,
    dailyQuestProgress,
    unlockedBadges,
    loadForChild,
    claimDailyQuest,
    stats,
  } = useRewardStore();
  const { equipped, loadForChild: loadMascot } = useMascotStore();

  const [countdown, setCountdown] = useState(getTimeUntilQuestReset());

  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const level = activeChild?.level ?? 1;
  const coins = activeChild?.coins ?? 0;

  useEffect(() => {
    if (activeChild?.id) {
      loadForChild(activeChild.id);
      loadMascot(activeChild.id, level, mascot);
    }
  }, [activeChild?.id, level, mascot]);

  useEffect(() => {
    const tick = setInterval(() => setCountdown(getTimeUntilQuestReset()), 1000);
    return () => clearInterval(tick);
  }, []);

  const completedCount = useMemo(
    () =>
      dailyQuests.filter((q) => {
        const prog = dailyQuestProgress.find((p) => p.questId === q.id);
        return prog?.completed || (prog?.progress ?? 0) >= q.target;
      }).length,
    [dailyQuests, dailyQuestProgress],
  );

  const hasClaimable = useMemo(
    () =>
      dailyQuestProgress.some((p) => {
        const quest = dailyQuests.find((q) => q.id === p.questId);
        if (!quest) return false;
        const done = p.completed || p.progress >= quest.target;
        return done && !p.claimed;
      }),
    [dailyQuestProgress, dailyQuests],
  );

  const mascotReaction = useMemo(
    () => getMascotQuestReaction(completedCount, dailyQuests.length, hasClaimable),
    [completedCount, dailyQuests.length, hasClaimable],
  );

  const handleClaim = async (questId: string) => {
    if (!activeChild) return;
    const grant = await claimDailyQuest(activeChild.id, questId, addCoins, addXP);
    if (grant) {
      Alert.alert('Görev tamamlandı!', `+${grant.coins} jeton · +${grant.xp} deneyim`);
    }
  };

  return (
    <View style={styles.root}>
      <DailyQuestBackground />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />

        <View style={styles.titleRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={CHILD_UI.purple} />
          </Pressable>
          <View style={styles.titleBlock}>
            <Text style={styles.pageTitle}>Günlük Görevler</Text>
            <Text style={styles.pageSub}>Bugünün tüm aktif görevleri</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <DailyQuestTimerStrip countdown={countdown} />

          <DailyQuestMascotPanel
            mascot={mascot}
            state={mascotReaction.state}
            message={mascotReaction.message}
            accessories={equipped}
            completedCount={completedCount}
            totalCount={dailyQuests.length}
          />

          {dailyQuests.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📋</Text>
              <Text style={styles.emptyText}>Henüz görev yüklenmedi</Text>
            </View>
          ) : (
            dailyQuests.map((quest) => {
              const prog = dailyQuestProgress.find((p) => p.questId === quest.id);
              return (
                <DailyQuestCard
                  key={quest.id}
                  quest={quest}
                  progress={prog?.progress ?? 0}
                  completed={prog?.completed ?? false}
                  claimed={prog?.claimed ?? false}
                  countdown={countdown}
                  onClaim={() => handleClaim(quest.id)}
                />
              );
            })
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CHILD_UI.bg },
  safe: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...CHILD_UI.cardShadow,
  },
  titleBlock: { flex: 1 },
  pageTitle: { fontSize: 24, fontWeight: '900', color: CHILD_UI.text },
  pageSub: { fontSize: 13, fontWeight: '600', color: CHILD_UI.textMuted, marginTop: 2 },
  scroll: { paddingTop: 8, paddingBottom: 24 },
  empty: { alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, color: CHILD_UI.textMuted, fontWeight: '600' },
  bottomSpacer: { height: 100 },
});
