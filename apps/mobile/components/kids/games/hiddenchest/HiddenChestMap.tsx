import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { HiddenChest } from '../../../../lib/kids/hiddenRewards';

export type SpotState = 'hidden' | 'revealed' | 'opened';

interface MapSpot {
  chest: HiddenChest;
  state: SpotState;
  isCurrent?: boolean;
}

interface HiddenChestMapProps {
  spots: MapSpot[];
  accentColor: string;
}

export function HiddenChestMap({ spots, accentColor }: HiddenChestMapProps) {
  return (
    <View style={[styles.map, { borderColor: accentColor + '66' }]}>
      <View style={styles.mapGrid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={[styles.gridLine, i % 2 === 0 ? styles.gridH : styles.gridV]} />
        ))}
      </View>
      <Text style={styles.mapLabel}>Hazine Haritası</Text>
      {spots.map((spot) => (
        <TreasureSpot key={spot.chest.id} spot={spot} accentColor={accentColor} />
      ))}
    </View>
  );
}

function TreasureSpot({ spot, accentColor }: { spot: MapSpot; accentColor: string }) {
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    if (spot.isCurrent && spot.state === 'hidden') {
      pulse.value = withRepeat(
        withSequence(withTiming(1, { duration: 500 }), withTiming(0.4, { duration: 500 })),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(spot.state === 'hidden' ? 0.35 : 1);
    }
  }, [spot.isCurrent, spot.state]);

  const anim = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const { chest, state } = spot;
  const left = `${chest.mapX * 100}%`;
  const top = `${chest.mapY * 100}%`;

  return (
    <Animated.View style={[styles.spot, { left, top }, anim]}>
      <View
        style={[
          styles.spotInner,
          state === 'hidden' && styles.spotHidden,
          state === 'revealed' && { borderColor: accentColor, backgroundColor: accentColor + '44' },
          state === 'opened' && styles.spotOpened,
          spot.isCurrent && state === 'hidden' && styles.spotCurrent,
        ]}
      >
        <Text style={styles.spotEmoji}>
          {state === 'hidden' ? '❓' : state === 'opened' ? '🎁' : chest.emoji}
        </Text>
      </View>
      {state !== 'hidden' && (
        <Text style={styles.spotLabel} numberOfLines={1}>
          {chest.label}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  map: {
    marginHorizontal: SPACING.lg,
    height: 260,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.lg,
    borderWidth: 3,
    overflow: 'hidden',
  },
  mapGrid: { ...StyleSheet.absoluteFillObject, opacity: 0.15 },
  gridLine: { position: 'absolute', backgroundColor: '#fff' },
  gridH: { left: 0, right: 0, height: 1, top: '33%' },
  gridV: { top: 0, bottom: 0, width: 1, left: '50%' },
  mapLabel: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.md,
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
  },
  spot: { position: 'absolute', alignItems: 'center', marginLeft: -24, marginTop: -24 },
  spotInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  spotHidden: { backgroundColor: 'rgba(0,0,0,0.35)' },
  spotCurrent: { borderColor: '#FFD93D', borderWidth: 3 },
  spotOpened: { backgroundColor: '#FFD93D55', borderColor: '#FFD93D' },
  spotEmoji: { fontSize: 22 },
  spotLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#fff',
    marginTop: 2,
    maxWidth: 72,
    textAlign: 'center',
  },
});
