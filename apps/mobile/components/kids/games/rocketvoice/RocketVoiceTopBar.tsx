import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RocketVoiceTopBarProps {
  progress: number;
  stars: number;
  roundLabel: string;
  onPause: () => void;
}

export function RocketVoiceTopBar({ progress, stars, roundLabel, onPause }: RocketVoiceTopBarProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={['#6C63FF', '#FFD93D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${Math.min(100, progress * 100)}%` }]}
          />
        </View>
        <Text style={styles.roundLabel}>{roundLabel}</Text>
      </View>

      <View style={styles.rightRow}>
        <View style={styles.starPill}>
          <Text style={styles.starEmoji}>⭐</Text>
          <Text style={styles.starCount}>{stars}</Text>
        </View>
        <Pressable onPress={onPause} style={styles.pauseBtn} hitSlop={8}>
          <Ionicons name="pause" size={22} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: SPACING.md,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  progressTrack: {
    flex: 1,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  progressFill: { height: '100%', borderRadius: RADIUS.pill },
  roundLabel: { fontSize: 13, fontWeight: '800', color: '#fff', minWidth: 48, textAlign: 'right' },
  rightRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: SPACING.md },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,217,61,0.25)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    gap: 4,
    borderWidth: 2,
    borderColor: 'rgba(255,217,61,0.45)',
  },
  starEmoji: { fontSize: 16 },
  starCount: { fontSize: 16, fontWeight: '900', color: '#FFD93D' },
  pauseBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
});
