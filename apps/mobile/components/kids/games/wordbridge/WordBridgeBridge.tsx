import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

export type BridgePieceState = 'missing' | 'forming' | 'solid' | 'melting';

interface BridgePiece {
  id: string;
  state: BridgePieceState;
}

interface WordBridgeBridgeProps {
  pieces: BridgePiece[];
  totalPieces: number;
}

function BridgeSegment({ state, index }: { state: BridgePieceState; index: number }) {
  const scale = useSharedValue(state === 'missing' ? 0.85 : 1);
  const opacity = useSharedValue(state === 'missing' ? 0.45 : 1);
  const meltY = useSharedValue(0);

  useEffect(() => {
    if (state === 'forming') {
      scale.value = withSpring(1, { damping: 8 });
      opacity.value = withSpring(1);
    } else if (state === 'solid') {
      scale.value = 1;
      opacity.value = 1;
    } else if (state === 'melting') {
      scale.value = withTiming(0.4, { duration: 500 });
      opacity.value = withTiming(0, { duration: 550 });
      meltY.value = withTiming(30, { duration: 500 });
    } else if (state === 'missing') {
      scale.value = withRepeat(
        withSequence(withTiming(0.9, { duration: 800 + index * 100 }), withTiming(0.85, { duration: 800 + index * 100 })),
        -1,
        true
      );
      opacity.value = 0.45;
      meltY.value = 0;
    }
  }, [state, index]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: meltY.value }],
    opacity: opacity.value,
  }));

  const colors: [string, string] =
    state === 'missing'
      ? ['#94A3B8', '#64748B']
      : state === 'melting'
        ? ['#FCA5A5', '#EF4444']
        : ['#F472B6', '#EC4899'];

  return (
    <Animated.View style={[styles.segment, anim]}>
      <LinearGradient colors={colors} style={styles.segmentFill}>
        {state === 'missing' ? (
          <Text style={styles.cracked}>💔</Text>
        ) : state === 'melting' ? (
          <Text style={styles.cracked}>🫠</Text>
        ) : (
          <Text style={styles.candy}>🍬</Text>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

export function WordBridgeBridge({ pieces, totalPieces }: WordBridgeBridgeProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.cliffs}>
        <View style={styles.cliffLeft}>
          <Text style={styles.cliffEmoji}>🏰</Text>
        </View>
        <View style={styles.gap}>
          <View style={styles.piecesRow}>
            {Array.from({ length: totalPieces }).map((_, i) => {
              const piece = pieces[i] ?? { id: `p-${i}`, state: 'missing' as BridgePieceState };
              return <BridgeSegment key={piece.id} state={piece.state} index={i} />;
            })}
          </View>
          <Text style={styles.chocolate}>🍫 çikolata nehri 🍫</Text>
        </View>
        <View style={styles.cliffRight}>
          <Text style={styles.cliffEmoji}>🍭</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.md, marginTop: SPACING.lg, marginBottom: SPACING.md },
  cliffs: { flexDirection: 'row', alignItems: 'flex-end' },
  cliffLeft: {
    width: 52,
    height: 64,
    backgroundColor: '#FBBF24',
    borderTopLeftRadius: RADIUS.md,
    borderTopRightRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#F59E0B',
  },
  cliffRight: {
    width: 52,
    height: 64,
    backgroundColor: '#F472B6',
    borderTopLeftRadius: RADIUS.sm,
    borderTopRightRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#EC4899',
  },
  cliffEmoji: { fontSize: 28 },
  gap: { flex: 1, alignItems: 'center', paddingBottom: 4 },
  piecesRow: { flexDirection: 'row', gap: 4, justifyContent: 'center', minHeight: 52 },
  segment: { width: 44, height: 48 },
  segmentFill: {
    flex: 1,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  cracked: { fontSize: 18 },
  candy: { fontSize: 20 },
  chocolate: { fontSize: 10, fontWeight: '800', color: '#78350F', marginTop: 6, opacity: 0.85 },
});
