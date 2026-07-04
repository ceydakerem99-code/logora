import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { DailyQuestTemplate } from '../../../lib/kids/rewards/types';
import { CHILD_UI } from '../ui/ChildDesignSystem';
import { formatQuestProgress, questProgressRatio, type QuestResetCountdown } from './dailyQuestUtils';

interface DailyQuestCardProps {
  quest: DailyQuestTemplate;
  progress: number;
  completed: boolean;
  claimed: boolean;
  countdown: QuestResetCountdown;
  onClaim?: () => void;
}

export function DailyQuestCard({
  quest,
  progress,
  completed,
  claimed,
  countdown,
  onClaim,
}: DailyQuestCardProps) {
  const ratio = questProgressRatio(progress, quest.target);
  const done = completed || progress >= quest.target;
  const glow = useSharedValue(0);

  useEffect(() => {
    if (done) {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 1200 }), withTiming(0.35, { duration: 1200 })),
        -1,
        true,
      );
    } else {
      glow.value = withTiming(0, { duration: 200 });
    }
  }, [done]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: done ? 0.15 + glow.value * 0.35 : 0.08,
    transform: [{ scale: done ? 1 + glow.value * 0.008 : 1 }],
  }));

  const fillWidth = useSharedValue(0);
  useEffect(() => {
    fillWidth.value = withTiming(ratio, { duration: 500 });
  }, [ratio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillWidth.value * 100}%`,
  }));

  const cardContent = (
    <>
      <View style={styles.header}>
        <View style={[styles.iconWrap, done && styles.iconWrapDone]}>
          <Text style={styles.emoji}>{quest.emoji}</Text>
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{quest.title}</Text>
          <Text style={styles.description}>{quest.description}</Text>
        </View>
        {claimed ? (
          <View style={styles.claimedBadge}>
            <Ionicons name="checkmark-done" size={16} color="#fff" />
          </View>
        ) : done ? (
          <View style={styles.doneBadge}>
            <Ionicons name="sparkles" size={14} color="#fff" />
          </View>
        ) : null}
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>İlerleme</Text>
          <Text style={[styles.progressValue, done && styles.progressValueDone]}>
            {done ? 'Tamamlandı!' : formatQuestProgress(progress, quest.target)}
          </Text>
        </View>
        <View style={styles.track}>
          <Animated.View style={[styles.fillWrap, fillStyle]}>
            <LinearGradient
              colors={done ? ['#34D399', '#10B981'] : ['#6C63FF', '#9B8CFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.rewardRow}>
          <Text style={styles.rewardLabel}>Ödül</Text>
          <View style={styles.rewardPills}>
            <View style={styles.coinPill}>
              <Text style={styles.rewardEmoji}>🪙</Text>
              <Text style={styles.rewardText}>{quest.coinReward}</Text>
            </View>
            <View style={styles.xpPill}>
              <Text style={styles.rewardEmoji}>⭐</Text>
              <Text style={styles.rewardText}>{quest.xpReward} deneyim</Text>
            </View>
          </View>
        </View>
        <View style={styles.timerRow}>
          <Ionicons name="time-outline" size={14} color={CHILD_UI.textMuted} />
          <Text style={styles.timerText}>{countdown.label}</Text>
        </View>
      </View>

      {done && !claimed && onClaim && (
        <Pressable onPress={onClaim} style={styles.claimBtn}>
          <LinearGradient colors={['#6C63FF', '#5548E6']} style={styles.claimGradient}>
            <Text style={styles.claimText}>Ödülü al</Text>
          </LinearGradient>
        </Pressable>
      )}
    </>
  );

  if (done) {
    return (
      <Animated.View style={[styles.glowWrap, glowStyle]}>
        <LinearGradient colors={['#D1FAE5', '#FFFFFF', '#FEF3C7']} style={styles.cardGradient}>
          {cardContent}
        </LinearGradient>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.card, glowStyle]}>
      {cardContent}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glowWrap: {
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 22,
    shadowColor: '#10B981',
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardGradient: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 2,
    borderColor: '#6EE7B7',
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E8EAF6',
    shadowColor: '#6C63FF',
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: CHILD_UI.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconWrapDone: { backgroundColor: '#D1FAE5' },
  emoji: { fontSize: 26 },
  titleBlock: { flex: 1 },
  title: { fontSize: 17, fontWeight: '800', color: CHILD_UI.text },
  description: { fontSize: 12, fontWeight: '600', color: CHILD_UI.textMuted, marginTop: 3 },
  doneBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: CHILD_UI.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: CHILD_UI.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBlock: { marginBottom: 14 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 11, fontWeight: '700', color: CHILD_UI.textMuted, textTransform: 'uppercase' },
  progressValue: { fontSize: 13, fontWeight: '800', color: CHILD_UI.purple },
  progressValueDone: { color: CHILD_UI.green },
  track: { height: 10, backgroundColor: '#F1F5F9', borderRadius: 5, overflow: 'hidden' },
  fillWrap: { height: '100%', borderRadius: 5, overflow: 'hidden' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  rewardRow: { flex: 1 },
  rewardLabel: { fontSize: 10, fontWeight: '700', color: CHILD_UI.textMuted, marginBottom: 6, textTransform: 'uppercase' },
  rewardPills: { flexDirection: 'row', gap: 8 },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CHILD_UI.yellowBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CHILD_UI.purpleLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  rewardEmoji: { fontSize: 14 },
  rewardText: { fontSize: 12, fontWeight: '800', color: CHILD_UI.text },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timerText: { fontSize: 13, fontWeight: '800', color: CHILD_UI.textMuted, fontVariant: ['tabular-nums'] },
  claimBtn: { marginTop: 14, borderRadius: 14, overflow: 'hidden' },
  claimGradient: { paddingVertical: 12, alignItems: 'center' },
  claimText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
