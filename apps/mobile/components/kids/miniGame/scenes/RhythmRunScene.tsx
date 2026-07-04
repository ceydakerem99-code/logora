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

export function RhythmRunScene({ prompt, animationState, isRecording }: MiniGameSceneProps) {
  const runX = useSharedValue(0);
  const bounceY = useSharedValue(0);
  const trip = useSharedValue(0);

  useEffect(() => {
    if (animationState === 'success') {
      trip.value = withSpring(0);
      runX.value = withRepeat(withSequence(withTiming(20, { duration: 200 }), withTiming(0, { duration: 200 })), -1, true);
      bounceY.value = withRepeat(withSequence(withTiming(-6, { duration: 150 }), withTiming(0, { duration: 150 })), -1, true);
    } else if (animationState === 'fail') {
      runX.value = withSpring(0);
      bounceY.value = withSpring(0);
      trip.value = withSequence(withTiming(1, { duration: 200 }), withSpring(0));
    } else if (isRecording) {
      runX.value = withRepeat(withSequence(withTiming(10, { duration: 300 }), withTiming(0, { duration: 300 })), -1, true);
    } else {
      runX.value = withSpring(0);
      bounceY.value = withSpring(0);
      trip.value = withSpring(0);
    }
  }, [animationState, isRecording]);

  const runnerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: runX.value },
      { translateY: bounceY.value + trip.value * 20 },
      { rotate: `${trip.value * 25}deg` }],
  }));

  const running = animationState === 'success' || isRecording;

  return (
    <SceneCard emoji="🏃" title="Ritim Koşusu" prompt={prompt} accentColor="#7C3AED">
      <View style={{ height: 70, justifyContent: 'center', marginTop: 8 }}>
        <Animated.Text style={[runnerStyle, { fontSize: 48, textAlign: 'center' }]}>
          {running ? '🐼💨' : animationState === 'fail' ? '🐼💫' : '🐼'}
        </Animated.Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4, marginTop: 4 }}>
        {['🎵', '🎵', '🎵', '🎵'].map((n, i) => (
          <Text key={i} style={{ fontSize: 16, opacity: running ? 1 : 0.3 }}>{n}</Text>
        ))}
      </View>
      <Text style={{ fontSize: 11, color: '#7C3AED', marginTop: 8, fontWeight: '600' }}>
        {animationState === 'success'
          ? 'Harika ritim!'
          : animationState === 'fail'
            ? 'Takıldın — ritme uyarak tekrar dene!'
            : 'Kelimeyi ritimle söyle!'}
      </Text>
    </SceneCard>
  );
}
