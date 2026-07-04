import { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { SceneCard } from './SceneCard';
import type { MiniGameSceneProps } from '../types';

function Bubble({ active, popped, delay }: { active: boolean; popped: boolean; delay: number }) {
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (popped) {
      scale.value = withSequence(withSpring(1.5), withTiming(0, { duration: 200 }));
      opacity.value = withTiming(0, { duration: 250 });
    } else if (active) {
      y.value = withRepeat(withSequence(withTiming(-12, { duration: 900 + delay }), withTiming(0, { duration: 900 + delay })), -1, true);
    } else {
      y.value = withTiming(40, { duration: 800 });
      opacity.value = withTiming(0.2, { duration: 800 });
    }
  }, [active, popped]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={style}>
      <Text style={{ fontSize: 36 }}>{popped ? '✨' : '🫧'}</Text>
    </Animated.View>
  );
}

export function BubbleCatchScene({ prompt, animationState }: MiniGameSceneProps) {
  const popped = animationState === 'success';
  const floated = animationState === 'fail';

  return (
    <SceneCard emoji="🫧" title="Bubble Ocean" prompt={prompt} accentColor="#0EA5E9">
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 12, gap: 8 }}>
        <Bubble active={false} popped={false} delay={0} />
        <Bubble active={!popped && !floated} popped={popped} delay={100} />
        <Bubble active={false} popped={false} delay={200} />
      </View>
      <Text style={{ fontSize: 11, color: '#0EA5E9', marginTop: 8, fontWeight: '600' }}>
        {popped ? 'Baloncuk patladı!' : floated ? 'Baloncuk kaçtı — tekrar söyle!' : 'Kelimeyi söyle, baloncuğu patlat!'}
      </Text>
    </SceneCard>
  );
}
