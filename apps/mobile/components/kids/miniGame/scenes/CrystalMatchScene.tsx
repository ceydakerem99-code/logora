import { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SceneCard } from './SceneCard';
import type { MiniGameSceneProps } from '../types';

export function CrystalMatchScene({ prompt, animationState }: MiniGameSceneProps) {
  const glow = useSharedValue(0.35);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (animationState === 'success') {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 400 }), withTiming(0.7, { duration: 400 })),
        -1,
        true,
      );
      scale.value = withSpring(1.15);
    } else if (animationState === 'fail') {
      glow.value = withTiming(0.15, { duration: 400 });
      scale.value = withSpring(0.85);
    } else if (animationState === 'recording') {
      glow.value = withRepeat(withSequence(withTiming(0.8, { duration: 300 }), withTiming(0.5, { duration: 300 })), -1, true);
    } else {
      glow.value = withSpring(0.35);
      scale.value = withSpring(1);
    }
  }, [animationState]);

  const crystalStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ scale: scale.value }],
  }));

  const lit = animationState === 'success';

  return (
    <SceneCard emoji="💎" title="Whisper Forest" prompt={prompt} accentColor="#10B981">
      <Animated.View style={crystalStyle}>
        <Text style={{ fontSize: 56, marginTop: 8 }}>{lit ? '💎✨' : animationState === 'fail' ? '🪨' : '💎'}</Text>
      </Animated.View>
      <Text style={{ fontSize: 11, color: '#10B981', marginTop: 8, fontWeight: '600' }}>
        {lit ? 'Kristal parladı!' : animationState === 'fail' ? 'Kristal söndü — sesi tekrarla!' : 'Doğru sesi söyle, kristali yak!'}
      </Text>
    </SceneCard>
  );
}
