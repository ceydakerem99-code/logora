import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { getTimeUntilQuestReset } from '../dailyquests/dailyQuestUtils';
import type { DailyQuestTemplate } from '../../../lib/kids/rewards/types';
import { HOME } from './homeTheme';

interface QuestProgress {
  questId: string;
  progress: number;
  completed: boolean;
}

interface KidsHomeDailyQuestsProps {
  quests: DailyQuestTemplate[];
  progress: QuestProgress[];
}

export function KidsHomeDailyQuests({ quests, progress }: KidsHomeDailyQuestsProps) {
  const [countdown, setCountdown] = useState(getTimeUntilQuestReset());

  useEffect(() => {
    const id = setInterval(() => setCountdown(getTimeUntilQuestReset()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Günlük Görevlerin</Text>
        <Text style={styles.timer}>Kalan Süre: {countdown.label}</Text>
      </View>

      <View style={styles.row}>
        {quests.slice(0, 3).map((quest) => {
          const prog = progress.find((p) => p.questId === quest.id);
          const current = prog?.progress ?? 0;
          const ratio = Math.min(1, current / quest.target);
          const done = prog?.completed;
          return (
            <QuestCard key={quest.id} quest={quest} ratio={ratio} current={current} done={done} />
          );
        })}
      </View>
    </View>
  );
}

function QuestCard({
  quest,
  ratio,
  current,
  done,
}: {
  quest: DailyQuestTemplate;
  ratio: number;
  current: number;
  done?: boolean;
}) {
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(ratio, { duration: 650 });
  }, [ratio]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{quest.emoji}</Text>
      </View>
      <Text style={styles.questTitle} numberOfLines={2}>{quest.title}</Text>
      <Text style={styles.fraction}>{done ? '✓' : `${current}/${quest.target}`}</Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]}>
          <LinearGradient colors={[HOME.lavender, HOME.lavenderDeep]} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>
      <View style={styles.rewardBadge}>
        <Text style={styles.rewardText}>+{quest.coinReward}</Text>
        <Text style={styles.rewardCoin}>🪙</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 20, marginBottom: 22 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 6,
  },
  title: { fontSize: 18, fontWeight: '900', color: HOME.ink },
  timer: { fontSize: 11, fontWeight: '800', color: HOME.lavenderDeep },
  row: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1,
    backgroundColor: HOME.white,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: HOME.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  icon: { fontSize: 24 },
  questTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: HOME.ink,
    textAlign: 'center',
    minHeight: 30,
    marginBottom: 4,
  },
  fraction: { fontSize: 11, fontWeight: '800', color: HOME.lavenderDeep, marginBottom: 6 },
  track: {
    width: '100%',
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  fill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 3,
  },
  rewardText: { fontSize: 12, fontWeight: '900', color: '#B45309' },
  rewardCoin: { fontSize: 12 },
});
