import { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { SceneCard } from './SceneCard';
import type { MiniGameSceneProps } from '../types';

const PALETTE = ['#EF4444', '#F59E0B', '#3B82F6', '#22C55E', '#A855F7', '#F97316'];

export function PaintWordsScene({ prompt, animationState, roundIndex }: MiniGameSceneProps) {
  const fillProgress = useSharedValue(0);

  useEffect(() => {
    if (animationState === 'success') {
      fillProgress.value = withSpring((roundIndex + 1) / 4);
    } else if (animationState === 'fail') {
      fillProgress.value = withTiming(roundIndex / 4, { duration: 200 });
    }
  }, [animationState, roundIndex]);

  const canvasStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + fillProgress.value * 0.6,
  }));

  const filled = animationState === 'success';

  return (
    <SceneCard emoji="🎨" title="Kelimeyle Boya" prompt={prompt} accentColor="#F97316">
      <Animated.View
        style={[
          canvasStyle,
          {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 6,
            marginTop: 12,
            padding: 12,
            borderRadius: 16,
            backgroundColor: filled ? '#FEF3C7' : '#E5E7EB',
          },
        ]}
      >
        {PALETTE.map((color, i) => (
          <View
            key={i}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: i <= roundIndex && filled ? color : '#D1D5DB',
              borderWidth: 2,
              borderColor: '#fff',
            }}
          />
        ))}
      </Animated.View>
      <Text style={{ fontSize: 11, color: '#F97316', marginTop: 8, fontWeight: '600' }}>
        {filled ? 'Renk açıldı!' : animationState === 'fail' ? 'Alan gri kaldı — tekrar söyle!' : 'Doğru telaffuz renkleri açar!'}
      </Text>
    </SceneCard>
  );
}
