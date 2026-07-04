import { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { SceneCard } from './SceneCard';
import type { MiniGameSceneProps } from '../types';

export function WordBridgeScene({ prompt, animationState, roundIndex, totalRounds }: MiniGameSceneProps) {
  const bridgeWidth = useSharedValue(0.33);

  useEffect(() => {
    const progress = (roundIndex + (animationState === 'success' ? 1 : 0)) / totalRounds;
    if (animationState === 'fail') {
      bridgeWidth.value = withTiming(Math.max(0.2, progress - 0.15), { duration: 300 });
    } else {
      bridgeWidth.value = withSpring(progress, { damping: 14 });
    }
  }, [animationState, roundIndex, totalRounds]);

  const bridgeStyle = useAnimatedStyle(() => ({
    width: `${Math.min(bridgeWidth.value * 100, 100)}%` as `${number}%`,
  }));

  const built = animationState === 'success';

  return (
    <SceneCard emoji="🌉" title="Candy Kingdom" prompt={prompt} accentColor="#EC4899">
      <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 8, textAlign: 'center', fontStyle: 'italic' }}>
        {prompt.displayText}
      </Text>
      <View style={{ width: '100%', height: 12, backgroundColor: '#FCE7F3', borderRadius: 6, marginTop: 12, overflow: 'hidden' }}>
        <Animated.View style={[bridgeStyle, { height: '100%', backgroundColor: built ? '#EC4899' : '#F472B6', borderRadius: 6 }]} />
      </View>
      <Text style={{ fontSize: 20, marginTop: 8 }}>{built ? '🍬🌉✨' : animationState === 'fail' ? '🌉💥' : '🌉'}</Text>
      <Text style={{ fontSize: 11, color: '#EC4899', marginTop: 4, fontWeight: '600' }}>
        {built ? 'Köprü tamamlandı!' : animationState === 'fail' ? 'Köprü kırıldı — cümleyi tekrar söyle!' : 'Eksik kelimeyi söyle!'}
      </Text>
    </SceneCard>
  );
}
