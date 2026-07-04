import { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const BURST_COUNT = 14;

interface PuzzleBossCrystalEffectsProps {
  active: boolean;
  onComplete?: () => void;
}

export function PuzzleBossCrystalEffects({ active, onComplete }: PuzzleBossCrystalEffectsProps) {
  if (!active) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {Array.from({ length: BURST_COUNT }).map((_, i) => (
        <BurstCrystal key={i} index={i} onLastComplete={i === BURST_COUNT - 1 ? onComplete : undefined} />
      ))}
      <CenterFlash />
    </View>
  );
}

function BurstCrystal({ index, onLastComplete }: { index: number; onLastComplete?: () => void }) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);
  const angle = (index / BURST_COUNT) * Math.PI * 2;
  const distance = 80 + (index % 4) * 35;
  const size = 14 + (index % 3) * 6;
  const emoji = index % 3 === 0 ? '💎' : index % 3 === 1 ? '✨' : '⭐';

  useEffect(() => {
    opacity.value = withSequence(withTiming(1, { duration: 120 }), withDelay(700, withTiming(0, { duration: 400 })));
    progress.value = withTiming(
      1,
      { duration: 900, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished && onLastComplete) {
          runOnJS(onLastComplete)();
        }
      }
    );
  }, []);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    const x = Math.cos(angle) * distance * t;
    const y = Math.sin(angle) * distance * t - 40 * t;
    return {
      opacity: opacity.value,
      transform: [{ translateX: x }, { translateY: y }, { scale: 0.5 + t * 0.8 }, { rotate: `${t * 180}deg` }],
    };
  });

  return (
    <Animated.Text style={[styles.crystal, { fontSize: size, left: width / 2 - 8, top: height * 0.38 }, style]}>
      {emoji}
    </Animated.Text>
  );
}

function CenterFlash() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withSequence(withTiming(0.85, { duration: 150 }), withTiming(0, { duration: 500 }));
    scale.value = withTiming(2.2, { duration: 650, easing: Easing.out(Easing.cubic) });
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[styles.flash, style]} />;
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 20 },
  crystal: { position: 'absolute' },
  flash: {
    position: 'absolute',
    left: width / 2 - 60,
    top: height * 0.36,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FBBF24',
    shadowColor: '#FDE68A',
    shadowOpacity: 1,
    shadowRadius: 30,
  },
});
