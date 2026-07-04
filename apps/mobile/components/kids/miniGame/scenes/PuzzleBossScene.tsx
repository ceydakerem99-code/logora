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

export function PuzzleBossScene({ prompt, animationState, roundIndex, totalRounds }: MiniGameSceneProps) {
  const bossScale = useSharedValue(1);
  const doorOpen = useSharedValue(0);
  const crystalGlow = useSharedValue(0);

  useEffect(() => {
    const progress = roundIndex / totalRounds;
    if (animationState === 'success') {
      bossScale.value = withSpring(0.85);
      doorOpen.value = withSpring(progress + 0.5);
      crystalGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: 400 }), withTiming(0.5, { duration: 400 })),
        -1,
        true,
      );
    } else if (animationState === 'fail') {
      bossScale.value = withSequence(withSpring(1.1), withSpring(1));
      crystalGlow.value = withTiming(0.2);
    } else {
      bossScale.value = withSpring(1);
      doorOpen.value = withSpring(progress);
      crystalGlow.value = withSpring(0);
    }
  }, [animationState, roundIndex, totalRounds]);

  const bossStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bossScale.value }],
  }));

  const doorStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + doorOpen.value * 0.7,
  }));

  const crystalStyle = useAnimatedStyle(() => ({
    opacity: crystalGlow.value,
  }));

  const defeated = animationState === 'success' && roundIndex + 1 >= totalRounds;

  return (
    <SceneCard emoji="👹" title="Bulmaca Koruyucusu" prompt={prompt} accentColor="#DC2626">
      <Animated.View style={bossStyle}>
        <Text style={{ fontSize: 44, marginTop: 4 }}>{defeated ? '😊✨' : '👹'}</Text>
      </Animated.View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 8 }}>
        <Animated.Text style={[doorStyle, { fontSize: 32 }]}>🚪</Animated.Text>
        <Animated.Text style={[crystalStyle, { fontSize: 32 }]}>💎</Animated.Text>
      </View>
      <Text style={{ fontSize: 11, color: '#DC2626', marginTop: 8, fontWeight: '600' }}>
        {animationState === 'success'
          ? 'Boss ipucu verdi — devam!'
          : animationState === 'fail'
            ? 'Boss: "Tekrar dene, ipucu: ' + (prompt.examplePronunciation ?? prompt.expectedText) + '"'
            : 'Boss kelime bulmacası soruyor!'}
      </Text>
    </SceneCard>
  );
}
