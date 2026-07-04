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

export function LostLetterScene({ prompt, animationState }: MiniGameSceneProps) {
  const letterY = useSharedValue(-30);
  const letterOpacity = useSharedValue(0.3);
  const hideX = useSharedValue(0);

  useEffect(() => {
    if (animationState === 'success') {
      hideX.value = withSpring(0);
      letterY.value = withSpring(0);
      letterOpacity.value = withSpring(1);
    } else if (animationState === 'fail') {
      letterOpacity.value = withTiming(0.2);
      hideX.value = withRepeat(
        withSequence(withTiming(-15, { duration: 150 }), withTiming(15, { duration: 150 })),
        3,
        true,
      );
      letterY.value = withTiming(-20, { duration: 300 });
    } else if (animationState === 'recording') {
      letterOpacity.value = withRepeat(withSequence(withTiming(0.8, { duration: 250 }), withTiming(0.4, { duration: 250 })), -1, true);
    } else {
      letterY.value = withSpring(-10);
      letterOpacity.value = withSpring(0.5);
      hideX.value = withSpring(0);
    }
  }, [animationState]);

  const letterStyle = useAnimatedStyle(() => ({
    opacity: letterOpacity.value,
    transform: [{ translateY: letterY.value }, { translateX: hideX.value }],
  }));

  const rescued = animationState === 'success';
  const letter = prompt.displayText.charAt(0) || prompt.expectedText.charAt(0);

  return (
    <SceneCard emoji="🔤" title="Kayıp Harf" prompt={prompt} accentColor="#059669">
      <Animated.View
        style={[
          letterStyle,
          {
            width: 72,
            height: 72,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 10,
            backgroundColor: rescued ? '#D1FAE5' : animationState === 'fail' ? '#FEE2E2' : '#ECFDF5',
            borderWidth: 3,
            borderColor: rescued ? '#10B981' : '#D1D5DB',
          },
        ]}
      >
        <Text style={{ fontSize: 36, fontWeight: 'bold', color: '#065F46' }}>{letter}</Text>
      </Animated.View>
      <Text style={{ fontSize: 24, marginTop: 6 }}>{rescued ? '🔤✨' : animationState === 'fail' ? '👻🔤' : '🔍'}</Text>
      <Text style={{ fontSize: 11, color: '#059669', marginTop: 4, fontWeight: '600' }}>
        {rescued ? 'Harf kurtarıldı!' : animationState === 'fail' ? 'Harf saklandı — sesi tekrarla!' : 'Kayıp harfi sesle bul!'}
      </Text>
    </SceneCard>
  );
}
