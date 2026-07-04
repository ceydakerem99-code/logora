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

export function HiddenChestScene({ prompt, animationState }: MiniGameSceneProps) {
  const lidY = useSharedValue(0);
  const sparkle = useSharedValue(0);

  useEffect(() => {
    if (animationState === 'success') {
      lidY.value = withSpring(-20);
      sparkle.value = withRepeat(
        withSequence(withTiming(1, { duration: 300 }), withTiming(0.3, { duration: 300 })),
        -1,
        true,
      );
    } else if (animationState === 'fail') {
      lidXReset();
      sparkle.value = withTiming(0);
    } else if (animationState === 'retry') {
      sparkle.value = withSpring(0.5);
    } else {
      lidXReset();
      sparkle.value = withSpring(0);
    }

    function lidXReset() {
      lidY.value = withSpring(0);
    }
  }, [animationState]);

  const lidStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lidY.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: sparkle.value,
  }));

  const opened = animationState === 'success';

  return (
    <SceneCard emoji="📦" title="Gizli Sandık" prompt={prompt} accentColor="#EAB308">
      <Animated.View style={lidStyle}>
        <Text style={{ fontSize: 48, marginTop: 8 }}>{opened ? '📦' : '❓📦'}</Text>
      </Animated.View>
      {opened && (
        <Animated.Text style={[glowStyle, { fontSize: 32 }]}>🎁✨💰</Animated.Text>
      )}
      <Text style={{ fontSize: 11, color: '#EAB308', marginTop: 8, fontWeight: '600' }}>
        {opened ? 'Hazine açıldı!' : animationState === 'fail' ? 'İpucu: doğru kelimeyi söyle!' : 'Ses ipucunu çöz!'}
      </Text>
    </SceneCard>
  );
}
