import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import type { RewardGrant } from '../../../lib/kids/rewards/types';

interface SessionSummaryStatsProps {
  pronunciationScore: number;
  fluencyScore: number;
  coinsEarned: number;
  xpEarned: number;
  rewards: RewardGrant[];
}

export function SessionSummaryStats({
  pronunciationScore,
  fluencyScore,
  coinsEarned,
  xpEarned,
  rewards,
}: SessionSummaryStatsProps) {
  const rewardLabels = rewards.length > 0
    ? rewards.map((r) => r.label)
    : [
        ...(coinsEarned > 0 ? [`${coinsEarned} jeton`] : []),
        ...(xpEarned > 0 ? [`${xpEarned} deneyim`] : []),
      ];

  return (
    <Animated.View entering={FadeInUp.delay(1100).duration(450)} style={styles.card}>
      <Text style={styles.cardTitle}>Sonuçların</Text>

      <View style={styles.scoreRow}>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreEmoji}>🎯</Text>
          <Text style={styles.scoreValue}>{pronunciationScore}%</Text>
          <Text style={styles.scoreLabel}>Telaffuz</Text>
        </View>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreEmoji}>💬</Text>
          <Text style={styles.scoreValue}>{fluencyScore}%</Text>
          <Text style={styles.scoreLabel}>Akıcılık</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.earnRow}>
        <View style={styles.earnItem}>
          <Text style={styles.earnEmoji}>🪙</Text>
          <Text style={styles.earnValue}>+{coinsEarned}</Text>
          <Text style={styles.earnLabel}>Kazanılan jeton</Text>
        </View>
        <View style={styles.earnItem}>
          <Text style={styles.earnEmoji}>⚡</Text>
          <Text style={styles.earnValue}>+{xpEarned}</Text>
          <Text style={styles.earnLabel}>Kazanılan deneyim</Text>
        </View>
      </View>

      {rewardLabels.length > 0 && (
        <View style={styles.rewardsBlock}>
          <Text style={styles.rewardsTitle}>Kazanılan ödüller</Text>
          {rewardLabels.map((label) => (
            <View key={label} style={styles.rewardPill}>
              <Text style={styles.rewardText}>🏅 {label}</Text>
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#312E81',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937', marginBottom: 14, textAlign: 'center' },
  scoreRow: { flexDirection: 'row', gap: 10 },
  scoreBox: {
    flex: 1,
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  scoreEmoji: { fontSize: 22, marginBottom: 4 },
  scoreValue: { fontSize: 24, fontWeight: '900', color: '#6C63FF' },
  scoreLabel: { fontSize: 11, fontWeight: '700', color: '#6B7280', marginTop: 4 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 16 },
  earnRow: { flexDirection: 'row', gap: 10 },
  earnItem: {
    flex: 1,
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  earnEmoji: { fontSize: 20 },
  earnValue: { fontSize: 20, fontWeight: '900', color: '#D97706', marginTop: 4 },
  earnLabel: { fontSize: 10, fontWeight: '700', color: '#92400E', marginTop: 2, textAlign: 'center' },
  rewardsBlock: { marginTop: 14 },
  rewardsTitle: { fontSize: 12, fontWeight: '800', color: '#6B7280', marginBottom: 8, textTransform: 'uppercase' },
  rewardPill: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  rewardText: { fontSize: 13, fontWeight: '700', color: '#059669' },
});
