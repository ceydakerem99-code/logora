import { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { SceneCard } from './SceneCard';
import type { MiniGameSceneProps } from '../types';

export function StoryKeeperScene({ prompt, animationState }: MiniGameSceneProps) {
  const pageTurn = useSharedValue(0);
  const blur = useSharedValue(0);

  useEffect(() => {
    if (animationState === 'success') {
      pageTurn.value = withSpring(1);
      blur.value = withTiming(0, { duration: 300 });
    } else if (animationState === 'fail') {
      blur.value = withTiming(1, { duration: 300 });
    } else if (animationState === 'retry') {
      blur.value = withSpring(0.5);
    } else {
      pageTurn.value = withSpring(0);
      blur.value = withSpring(0);
    }
  }, [animationState]);

  const bookStyle = useAnimatedStyle(() => ({
    opacity: 1 - blur.value * 0.4,
    transform: [{ rotateY: `${pageTurn.value * 15}deg` }],
  }));

  const continuing = animationState === 'success';

  return (
    <SceneCard emoji="📖" title="Magic Library" prompt={prompt} accentColor="#8B5CF6">
      <Animated.View style={bookStyle}>
        <Text style={{ fontSize: 16, color: '#4B5563', marginTop: 10, textAlign: 'center', fontStyle: 'italic', lineHeight: 24 }}>
          {prompt.displayText}
        </Text>
        <Text style={{ fontSize: 32, textAlign: 'center', marginTop: 8 }}>{continuing ? '📖✨' : animationState === 'fail' ? '📖⏸️' : '📖'}</Text>
      </Animated.View>
      <Text style={{ fontSize: 11, color: '#8B5CF6', marginTop: 8, fontWeight: '600' }}>
        {continuing ? 'Hikaye devam ediyor!' : animationState === 'fail' ? 'Hikaye durdu — eksik kelimeyi söyle!' : 'Eksik kelimeyi tamamla!'}
      </Text>
    </SceneCard>
  );
}
