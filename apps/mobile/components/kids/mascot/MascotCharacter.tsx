import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import type { MascotType } from '@logora/shared/types/database';
import {
  getMascotPersonality,
  type MascotState,
  type EquippedAccessories,
} from '../../../lib/kids/mascot';
import type { MascotAppearance } from '../../../lib/kids/mascot/appearance';
import { mergeAppearance } from '../../../lib/kids/mascot/appearance';
import { useMascotStore } from '../../../stores/mascotStore';
import { MascotAvatarSvg } from './MascotAvatarSvg';

interface MascotCharacterProps {
  type: MascotType;
  state?: MascotState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  accessories?: EquippedAccessories;
  appearance?: Partial<MascotAppearance>;
  showShadow?: boolean;
}

const SIZES = {
  xs: 48,
  sm: 64,
  md: 96,
  lg: 128,
  xl: 168,
};

export function MascotCharacter({
  type,
  state = 'idle',
  size = 'md',
  accessories = {},
  appearance: appearanceOverride,
  showShadow = true,
}: MascotCharacterProps) {
  const personality = getMascotPersonality(type);
  const pixelSize = SIZES[size];
  const speed = personality.animationSpeed;
  const bounce = personality.bounceIntensity;
  const storeAppearance = useMascotStore((s) => s.appearance);
  const appearance = mergeAppearance(type, { ...storeAppearance, ...appearanceOverride });

  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    translateX.value = 0;
    rotate.value = 0;
    scale.value = 1;

    const baseDur = Math.round(800 / speed);

    switch (state) {
      case 'idle':
        translateY.value = withRepeat(
          withSequence(
            withTiming(-5 * bounce, { duration: baseDur, easing: Easing.inOut(Easing.ease) }),
            withTiming(0, { duration: baseDur, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          true,
        );
        break;
      case 'happy':
        translateY.value = withRepeat(
          withSequence(withSpring(-14 * bounce, { damping: 6 }), withSpring(0, { damping: 8 })),
          3,
          false,
        );
        scale.value = withSequence(withSpring(1.08), withSpring(1));
        break;
      case 'celebrate':
        rotate.value = withRepeat(withTiming(8, { duration: Math.round(300 / speed) }), 6, true);
        translateY.value = withRepeat(
          withSequence(withSpring(-16 * bounce), withSpring(0)),
          4,
          false,
        );
        break;
      case 'retry':
        translateX.value = withRepeat(
          withSequence(withTiming(5, { duration: 180 }), withTiming(-5, { duration: 180 }), withTiming(0, { duration: 180 })),
          2,
          false,
        );
        break;
      case 'thinking':
        rotate.value = withRepeat(
          withSequence(withTiming(-5, { duration: 600 }), withTiming(5, { duration: 600 })),
          -1,
          true,
        );
        break;
      case 'guiding':
        translateX.value = withRepeat(
          withSequence(withTiming(8, { duration: 500 }), withTiming(0, { duration: 500 })),
          -1,
          true,
        );
        break;
      case 'surprised':
        scale.value = withSequence(withSpring(1.15, { damping: 4 }), withSpring(1));
        translateY.value = withSpring(-10 * bounce);
        break;
      case 'sad':
        translateY.value = withSpring(3);
        rotate.value = withSpring(-4);
        scale.value = withSpring(0.94);
        break;
      case 'victory':
        translateY.value = withRepeat(
          withSequence(withSpring(-22 * bounce, { damping: 5 }), withSpring(0, { damping: 8 })),
          3,
          false,
        );
        scale.value = withSequence(withSpring(1.12), withSpring(1.04));
        break;
      default:
        translateY.value = withTiming(0);
    }
  }, [state, type]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value },
    ],
  }));

  const confetti = state === 'celebrate' || state === 'victory';

  return (
    <View style={[styles.wrapper, { width: pixelSize, height: pixelSize * 1.18 + 8 }]}>
      {showShadow && (
        <View style={[styles.shadow, { width: pixelSize * 0.65, bottom: 2 }]} />
      )}

      <Animated.View style={[styles.bodyWrap, bodyStyle]}>
        <MascotAvatarSvg
          type={type}
          state={state}
          size={pixelSize}
          appearance={appearance}
          accessories={accessories}
        />
      </Animated.View>

      {confetti && (
        <View style={styles.confettiWrap} pointerEvents="none">
          {['✨', '⭐', '✨', '⭐'].map((c, i) => (
            <Animated.Text key={i} style={[styles.confetti, { left: i * 16, top: i % 2 === 0 ? 0 : 6 }]}>
              {c}
            </Animated.Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'flex-end' },
  shadow: {
    position: 'absolute',
    height: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  bodyWrap: { alignItems: 'center', justifyContent: 'center' },
  confettiWrap: { position: 'absolute', top: -4, width: '100%', height: 20 },
  confetti: { position: 'absolute', fontSize: 12 },
});
