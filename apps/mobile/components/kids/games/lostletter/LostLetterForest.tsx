import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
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
import type { LetterForestState } from './lostLetterUtils';

interface LostLetterForestProps {
  letter: string;
  forestX: number;
  forestY: number;
  state: LetterForestState;
  onTapLetter: () => void;
  disabled?: boolean;
}

export function LostLetterForest({ letter, forestX, forestY, state, onTapLetter, disabled }: LostLetterForestProps) {
  return (
    <View style={styles.scene}>
      <View style={styles.ground}>
        <LinearGradient colors={['#065F4688', '#064E3BCC']} style={StyleSheet.absoluteFill} />
      </View>

      <ForestDecor />

      {state !== 'rescued' && (
        <HiddenLetter
          letter={letter}
          forestX={forestX}
          forestY={forestY}
          state={state}
          onTap={onTapLetter}
          disabled={disabled || state === 'hiding'}
        />
      )}

      {state === 'selected' && (
        <View style={styles.promptBanner}>
          <Text style={styles.promptText}>"{letter}" harfini söyle!</Text>
        </View>
      )}
    </View>
  );
}

function ForestDecor() {
  return (
    <>
      <Text style={[styles.decor, { left: '10%', top: '8%' }]}>🌿</Text>
      <Text style={[styles.decor, { right: '12%', top: '12%' }]}>🍃</Text>
      <Text style={[styles.decor, { left: '6%', top: '55%' }]}>🪵</Text>
      <Text style={[styles.decor, { right: '8%', top: '48%' }]}>🌿</Text>
    </>
  );
}

function HiddenLetter({
  letter,
  forestX,
  forestY,
  state,
  onTap,
  disabled,
}: {
  letter: string;
  forestX: number;
  forestY: number;
  state: LetterForestState;
  onTap: () => void;
  disabled?: boolean;
}) {
  const sparkle = useSharedValue(0.4);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(state === 'hiding' ? 0.15 : 1);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (state === 'sparkling') {
      opacity.value = withSpring(1);
      sparkle.value = withRepeat(
        withSequence(withTiming(1, { duration: 500 }), withTiming(0.35, { duration: 500 })),
        -1,
        true
      );
      scale.value = withRepeat(
        withSequence(withTiming(1.08, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1,
        true
      );
    } else if (state === 'selected') {
      sparkle.value = withTiming(0.8);
      scale.value = withSpring(1.15);
      opacity.value = withSpring(1);
    } else if (state === 'hiding') {
      sparkle.value = withTiming(0);
      opacity.value = withSequence(withTiming(0.1, { duration: 300 }), withTiming(0, { duration: 200 }));
      shake.value = withSequence(withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }), withTiming(0, { duration: 60 }));
      scale.value = withTiming(0.6, { duration: 400 });
    }
  }, [state]);

  const letterStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateX: shake.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({ opacity: sparkle.value }));

  const left = `${forestX * 100}%` as `${number}%`;
  const top = `${forestY * 100}%` as `${number}%`;

  return (
    <Pressable
      onPress={onTap}
      disabled={disabled || state === 'selected'}
      style={[styles.letterPress, { left, top }]}
      hitSlop={16}
    >
      <Animated.View style={[styles.sparkleRing, sparkleStyle]}>
        <Text style={styles.sparkleEmoji}>✨</Text>
      </Animated.View>
      <Animated.View
        style={[
          styles.letterTile,
          state === 'selected' && styles.letterSelected,
          letterStyle,
        ]}
      >
        <LinearGradient
          colors={state === 'selected' ? ['#FDE68A', '#FBBF24'] : ['#D1FAE5', '#6EE7B7']}
          style={styles.letterGrad}
        >
          <Text style={styles.letterText}>{letter}</Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scene: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    height: 220,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#34D39933',
    backgroundColor: 'rgba(2,44,34,0.5)',
  },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
  },
  decor: { position: 'absolute', fontSize: 28, opacity: 0.35 },
  letterPress: {
    position: 'absolute',
    marginLeft: -36,
    marginTop: -36,
    width: 72,
    alignItems: 'center',
  },
  sparkleRing: { position: 'absolute', top: -18, alignSelf: 'center' },
  sparkleEmoji: { fontSize: 22 },
  letterTile: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#10B981',
    shadowColor: '#6EE7B7',
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 6,
  },
  letterSelected: { borderColor: '#FBBF24' },
  letterGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontSize: 32, fontWeight: '900', color: '#064E3B' },
  promptBanner: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(251,191,36,0.92)',
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  promptText: { fontSize: 13, fontWeight: '800', color: '#451A03' },
});
