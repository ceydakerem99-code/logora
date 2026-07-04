import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BouncePressable } from '../home/BouncePressable';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';
import type { KidsWorld } from '../../../lib/kids/worlds';

export type WorldNodeState = 'locked' | 'unlocked' | 'current' | 'complete';

interface WorldMapNodeItemProps {
  world: KidsWorld;
  state: WorldNodeState;
  progressPercent: number;
  align: 'left' | 'right' | 'center';
  onPress: () => void;
}

export function WorldMapNodeItem({ world, state, progressPercent, align, onPress }: WorldMapNodeItemProps) {
  const float = useSharedValue(0);
  const portalPulse = useSharedValue(1);
  const fogDrift = useSharedValue(0);
  const iconSpin = useSharedValue(0);

  const isLocked = state === 'locked';
  const isCurrent = state === 'current';
  const isComplete = state === 'complete';

  useEffect(() => {
    if (isLocked) {
      fogDrift.value = withRepeat(
        withSequence(withTiming(4, { duration: 2200 }), withTiming(-4, { duration: 2200 })),
        -1,
        true
      );
      return;
    }
    float.value = withRepeat(
      withSequence(withTiming(-5, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400 })),
      -1,
      true
    );
    if (isCurrent) {
      portalPulse.value = withRepeat(
        withSequence(withTiming(1.08, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1,
        true
      );
      iconSpin.value = withRepeat(withTiming(360, { duration: 8000, easing: Easing.linear }), -1, false);
    }
  }, [isLocked, isCurrent]);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const portalStyle = useAnimatedStyle(() => ({ transform: [{ scale: portalPulse.value }] }));
  const fogStyle = useAnimatedStyle(() => ({ transform: [{ translateX: fogDrift.value }] }));
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${iconSpin.value}deg` }] }));

  const alignSelf = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';

  const cardColors: [string, string] = isLocked
    ? ['#64748B', '#475569']
    : isCurrent
      ? ['#6C63FF', '#9B8CFF']
      : isComplete
        ? ['#4CAF50', '#86EFAC']
        : [world.accentColor, world.skyColors[1] ?? world.accentColor];

  return (
    <View style={[styles.row, { alignSelf }]}>
      <BouncePressable onPress={onPress} style={styles.pressable}>
        <Animated.View style={[isCurrent ? portalStyle : floatStyle, isCurrent && styles.currentGlow]}>
          <LinearGradient colors={cardColors} style={[styles.card, isLocked && styles.cardLocked]}>
            {isCurrent && (
              <Animated.View style={[styles.portalRing, spinStyle]}>
                <Text style={styles.portalEmoji}>{world.portalEmoji}</Text>
              </Animated.View>
            )}

            <View style={[styles.iconWrap, isLocked && styles.iconSleep]}>
              <Text style={[styles.icon, isLocked && styles.iconDim]}>{isLocked ? '💤' : world.emoji}</Text>
            </View>

            <Text style={styles.title} numberOfLines={2}>
              {world.title}
            </Text>

            {!isLocked && (
              <View style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
                </View>
                <Text style={styles.progressText}>{progressPercent}%</Text>
              </View>
            )}

            {isLocked && (
              <View style={styles.lockRow}>
                <Ionicons name="lock-closed" size={14} color="rgba(255,255,255,0.85)" />
                <Text style={styles.lockText}>Uyuyor</Text>
              </View>
            )}

            {isComplete && (
              <View style={styles.completeBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#fff" />
                <Text style={styles.completeText}>Tamamlandı</Text>
              </View>
            )}

            {isCurrent && (
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>Aktif Portal</Text>
              </View>
            )}
          </LinearGradient>

          {isLocked && (
            <Animated.View style={[styles.fogOverlay, fogStyle]} pointerEvents="none">
              <Text style={styles.fogEmoji}>🌫️</Text>
            </Animated.View>
          )}
        </Animated.View>
      </BouncePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '78%', marginVertical: SPACING.sm },
  pressable: { width: '100%' },
  card: {
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    ...SHADOW.card,
    minHeight: 148,
    overflow: 'hidden',
  },
  cardLocked: { opacity: 0.75 },
  currentGlow: {
    shadowColor: '#FFD93D',
    shadowOpacity: 0.9,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  portalRing: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,217,61,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFD93D',
  },
  portalEmoji: { fontSize: 20 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  iconSleep: { backgroundColor: 'rgba(0,0,0,0.15)' },
  icon: { fontSize: 40 },
  iconDim: { opacity: 0.6 },
  title: {
    fontSize: 17,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowRadius: 4,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm, gap: 8, width: '100%' },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#FFD93D', borderRadius: 4 },
  progressText: { fontSize: 12, fontWeight: '800', color: '#fff', minWidth: 36 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: SPACING.sm },
  lockText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  completeText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  currentBadge: {
    marginTop: SPACING.sm,
    backgroundColor: '#FFD93D',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  currentBadgeText: { fontSize: 11, fontWeight: '900', color: '#1F2937' },
  fogOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(148,163,184,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.card,
  },
  fogEmoji: { fontSize: 36, opacity: 0.7 },
});
