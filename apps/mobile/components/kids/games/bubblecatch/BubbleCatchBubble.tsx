import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { SPACING, RADIUS } from '@logora/shared/design';

export interface BubbleLayout {
  id: string;
  word: string;
  color: string;
  isTarget: boolean;
  left: string;
  top: string;
  size: number;
  floatSeed: number;
}

interface BubbleCatchBubbleProps {
  bubble: BubbleLayout;
  popped: boolean;
  wiggle: boolean;
  onPopComplete?: () => void;
}

export function BubbleCatchBubble({ bubble, popped, wiggle, onPopComplete }: BubbleCatchBubbleProps) {
  const driftX = useSharedValue(0);
  const driftY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const splashScale = useSharedValue(0);

  useEffect(() => {
    if (popped) {
      scale.value = withSequence(withSpring(1.35), withTiming(0, { duration: 280 }));
      opacity.value = withTiming(0, { duration: 320 });
      splashScale.value = withTiming(1, { duration: 400 }, (finished) => {
        if (finished && onPopComplete) runOnJS(onPopComplete)();
      });
      return;
    }

    const durX = 2400 + bubble.floatSeed * 400;
    const durY = 1800 + bubble.floatSeed * 300;
    driftX.value = withRepeat(
      withSequence(
        withTiming(12, { duration: durX, easing: Easing.inOut(Easing.sin) }),
        withTiming(-12, { duration: durX, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    driftY.value = withRepeat(
      withSequence(
        withTiming(-16, { duration: durY, easing: Easing.inOut(Easing.sin) }),
        withTiming(10, { duration: durY, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [popped, bubble.floatSeed]);

  useEffect(() => {
    if (wiggle && !popped) {
      driftX.value = withRepeat(
        withSequence(withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 })),
        6,
        true
      );
    }
  }, [wiggle, popped]);

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: driftX.value }, { translateY: driftY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const splashStyle = useAnimatedStyle(() => ({
    transform: [{ scale: splashScale.value }],
    opacity: splashScale.value * 0.9,
  }));

  const innerSize = bubble.size;

  return (
    <Animated.View style={[styles.wrap, { left: bubble.left, top: bubble.top }, bubbleStyle]}>
      {popped && (
        <Animated.View style={[styles.splash, splashStyle]}>
          <Text style={styles.splashDrop}>💦</Text>
          <Text style={[styles.splashDrop, styles.splashDrop2]}>💧</Text>
          <Text style={[styles.splashDrop, styles.splashDrop3]}>✨</Text>
        </Animated.View>
      )}

      <View
        style={[
          styles.bubble,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: bubble.color + '55',
            borderColor: bubble.isTarget ? '#FFD93D' : bubble.color,
          },
          bubble.isTarget && styles.targetRing,
        ]}
      >
        <View style={[styles.shine, { width: innerSize * 0.35, height: innerSize * 0.2 }]} />
        <Text style={[styles.word, { fontSize: innerSize * 0.22 }]} numberOfLines={1}>
          {bubble.word}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  bubble: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#38BDF8',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    overflow: 'hidden',
  },
  targetRing: {
    borderWidth: 4,
    shadowColor: '#FFD93D',
    shadowOpacity: 0.8,
    shadowRadius: 16,
  },
  shine: {
    position: 'absolute',
    top: '18%',
    left: '20%',
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderRadius: RADIUS.pill,
    transform: [{ rotate: '-35deg' }],
  },
  word: {
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 4,
    paddingHorizontal: 6,
  },
  splash: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  splashDrop: { position: 'absolute', fontSize: 32 },
  splashDrop2: { fontSize: 24, transform: [{ translateX: 28 }, { translateY: -12 }] },
  splashDrop3: { fontSize: 20, transform: [{ translateX: -24 }, { translateY: 8 }] },
});
