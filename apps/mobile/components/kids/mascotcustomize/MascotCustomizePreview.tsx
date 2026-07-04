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
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { MascotCharacter } from '../mascot/MascotCharacter';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories, MascotState } from '../../../lib/kids/mascot';

interface MascotCustomizePreviewProps {
  mascot: MascotType;
  equipped: EquippedAccessories;
  mascotState?: MascotState;
}

export function MascotCustomizePreview({ mascot, equipped, mascotState = 'idle' }: MascotCustomizePreviewProps) {
  const rotateY = useSharedValue(0);
  const platform = useSharedValue(0);

  useEffect(() => {
    platform.value = withRepeat(
      withSequence(withTiming(-4, { duration: 1800 }), withTiming(0, { duration: 1800 })),
      -1,
      true
    );
  }, []);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      rotateY.value = Math.max(-28, Math.min(28, e.translationX * 0.12));
    })
    .onEnd(() => {
      rotateY.value = withSpring(0, { damping: 12 });
    });

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateY: `${rotateY.value}deg` },
      { scale: 1.35 },
      { translateY: platform.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 + Math.abs(rotateY.value) * 0.008 }, { scale: 0.9 + Math.abs(rotateY.value) * 0.002 }],
    opacity: 0.25,
  }));

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#FFFFFF88', '#F5F3FF44', 'transparent']} style={styles.stageGlow} />
      <GestureDetector gesture={pan}>
        <Animated.View style={styles.stage}>
          <Animated.View style={[styles.shadow, shadowStyle]} />
          <Animated.View style={mascotStyle}>
            <MascotCharacter type={mascot} state={mascotState} size="xl" accessories={equipped} showShadow={false} />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
      <Text style={styles.hint}>Döndürmek için sürükle</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', minHeight: 220, justifyContent: 'center' },
  stageGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: 10,
  },
  stage: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shadow: {
    position: 'absolute',
    bottom: 18,
    width: 100,
    height: 18,
    borderRadius: 50,
    backgroundColor: '#7C3AED',
  },
  hint: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '700',
    color: '#A78BFA',
  },
});
