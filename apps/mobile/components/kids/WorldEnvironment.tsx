import { useEffect } from 'react';
import { View, Text, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { KidsWorld, WorldVisualElement } from '../../lib/kids/worlds';
import { sliceVisualElements } from '../../lib/kids/ageVisuals';
import type { AgeGroup } from '../../lib/kids/ageConfig';

const { width: SW } = Dimensions.get('window');

interface WorldEnvironmentProps {
  world: KidsWorld;
  ageGroup: AgeGroup;
  height?: number;
}

function FloatingElement({ el, index }: { el: WorldVisualElement; index: number }) {
  const drift = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    const duration = 2200 + index * 400;
    if (el.animated === 'float' || el.animated === 'drift') {
      drift.value = withRepeat(
        withSequence(
          withTiming(-10, { duration, easing: Easing.inOut(Easing.ease) }),
          withTiming(10, { duration, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    }
    if (el.animated === 'pulse') {
      scale.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 1200 }), withTiming(1, { duration: 1200 })),
        -1,
        true,
      );
    }
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: drift.value },
      { scale: scale.value },
    ],
  }));

  const fontSize = el.size === 'lg' ? 36 : el.size === 'md' ? 26 : 18;

  return (
    <Animated.View
      style={[
        style,
        {
          position: 'absolute',
          left: el.x * (SW - 48),
          top: el.y * 120,
        },
      ]}
    >
      <Text style={{ fontSize }}>{el.emoji}</Text>
    </Animated.View>
  );
}

/** 2.5D parallax environment layer for a world hub */
export function WorldEnvironment({ world, ageGroup, height = 200 }: WorldEnvironmentProps) {
  const elements = sliceVisualElements(world.visualElements, ageGroup);
  const parallax = useSharedValue(0);

  useEffect(() => {
    parallax.value = withRepeat(
      withTiming(1, { duration: 8000, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const farStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(parallax.value, [0, 1], [0, -20]) }],
  }));

  return (
    <View style={{ height, overflow: 'hidden' }}>
      <LinearGradient
        colors={[world.skyColors[0], world.skyColors[1], world.skyColors[2] ?? world.groundColor]}
        style={{ flex: 1 }}
      >
        <Animated.View style={farStyle}>
          {elements.map((el, i) => (
            <FloatingElement key={`${el.emoji}-${i}`} el={el} index={i} />
          ))}
        </Animated.View>
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 48,
            backgroundColor: world.groundColor,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            opacity: 0.9,
          }}
        />
      </LinearGradient>
    </View>
  );
}
