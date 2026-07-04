import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { getTimeUntilQuestReset } from '../dailyquests/dailyQuestUtils';
import type { DailyQuestTemplate } from '../../../lib/kids/rewards/types';
import { BouncePressable } from './BouncePressable';
import { HOME } from './homeTheme';

interface QuestProgress {
  questId: string;
  progress: number;
  completed: boolean;
}

interface KidsHomeTodayQuestProps {
  quests: DailyQuestTemplate[];
  progress: QuestProgress[];
}

export function KidsHomeTodayQuest({ quests, progress }: KidsHomeTodayQuestProps) {
  const router = useRouter();
  const [countdown, setCountdown] = useState(getTimeUntilQuestReset());
  const quest = quests[0];

  useEffect(() => {
    const id = setInterval(() => setCountdown(getTimeUntilQuestReset()), 1000);
    return () => clearInterval(id);
  }, []);

  const fill = useSharedValue(0);
  useEffect(() => {
    if (!quest) return;
    const prog = progress.find((p) => p.questId === quest.id);
    const ratio = Math.min(1, (prog?.progress ?? 0) / quest.target);
    fill.value = withTiming(ratio, { duration: 650 });
  }, [quest, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  if (!quest) return null;

  const prog = progress.find((p) => p.questId === quest.id);
  const current = prog?.progress ?? 0;
  const done = prog?.completed;

  return (
    <BouncePressable onPress={() => router.push('/(child)/quests' as any)} style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Bugünkü Görev</Text>
          <Text style={styles.timer}>{countdown.label}</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.iconBox}>
            <Text style={styles.icon}>{quest.emoji}</Text>
          </View>
          <View style={styles.meta}>
            <Text style={styles.questTitle}>{quest.title}</Text>
            <Text style={styles.fraction}>{done ? 'Tamamlandı ✓' : `${current}/${quest.target}`}</Text>
            <View style={styles.track}>
              <Animated.View style={[styles.fill, fillStyle]}>
                <LinearGradient colors={[HOME.lavender, HOME.lavenderDeep]} style={StyleSheet.absoluteFill} />
              </Animated.View>
            </View>
          </View>
          <View style={styles.reward}>
            <Text style={styles.rewardText}>+{quest.coinReward}</Text>
            <Text>🪙</Text>
          </View>
        </View>
      </View>
    </BouncePressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 16 },
  card: {
    backgroundColor: HOME.white,
    borderRadius: 22,
    padding: 16,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 15, fontWeight: '900', color: HOME.ink },
  timer: { fontSize: 11, fontWeight: '800', color: HOME.lavenderDeep },
  body: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: HOME.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 26 },
  meta: { flex: 1, minWidth: 0 },
  questTitle: { fontSize: 14, fontWeight: '800', color: HOME.ink, marginBottom: 4 },
  fraction: { fontSize: 11, fontWeight: '700', color: HOME.lavenderDeep, marginBottom: 6 },
  track: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4, overflow: 'hidden' },
  reward: {
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
  },
  rewardText: { fontSize: 14, fontWeight: '900', color: '#B45309' },
});
