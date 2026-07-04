import { useEffect } from 'react';
import { View, Text } from 'react-native';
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

export function RocketVoiceScene({ prompt, animationState, isRecording }: MiniGameSceneProps) {
  const rocketY = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const flameScale = useSharedValue(0.6);

  useEffect(() => {
    if (animationState === 'success') {
      shakeX.value = 0;
      flameScale.value = withSpring(1.4);
      rocketY.value = withSpring(-120, { damping: 10 });
    } else if (animationState === 'fail') {
      rocketY.value = withSpring(0);
      flameScale.value = withTiming(0.3);
      shakeX.value = withRepeat(
        withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 })),
        6,
        true,
      );
    } else if (animationState === 'recording') {
      shakeX.value = withRepeat(
        withSequence(withTiming(-3, { duration: 80 }), withTiming(3, { duration: 80 })),
        -1,
        true,
      );
      flameScale.value = withRepeat(withSequence(withTiming(1.1, { duration: 200 }), withTiming(0.8, { duration: 200 })), -1, true);
    } else if (animationState === 'retry') {
      shakeX.value = withSpring(0);
      flameScale.value = withSpring(0.7);
    } else {
      rocketY.value = withSpring(0);
      shakeX.value = withSpring(0);
      flameScale.value = withSpring(0.6);
    }
  }, [animationState]);

  const rocketStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rocketY.value }, { translateX: shakeX.value }],
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
  }));

  return (
    <SceneCard emoji="🚀" title="Space Echo" prompt={prompt} accentColor="#6366F1">
      <View style={{ height: 100, alignItems: 'center', justifyContent: 'flex-end', marginTop: 8 }}>
        <Animated.View style={rocketStyle}>
          <Text style={{ fontSize: 48 }}>🚀</Text>
          <Animated.Text style={[flameStyle, { fontSize: 24, textAlign: 'center', marginTop: -8 }]}>
            {isRecording || animationState === 'success' ? '🔥' : '💨'}
          </Animated.Text>
        </Animated.View>
      </View>
      <Text style={{ fontSize: 11, color: '#6366F1', marginTop: 8, fontWeight: '600' }}>
        {animationState === 'success'
          ? 'Roket fırladı!'
          : animationState === 'fail'
            ? 'Ses gücü yetmedi — tekrar dene!'
            : 'Sesi uzat, roketi güçlendir!'}
      </Text>
    </SceneCard>
  );
}
