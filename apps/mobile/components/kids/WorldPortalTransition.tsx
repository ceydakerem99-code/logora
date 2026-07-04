import { useEffect } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { getWorld, type WorldId } from '../../lib/kids/worlds';
import type { MascotType } from '@logora/shared/types/database';
import { MascotCharacter } from './mascot/MascotCharacter';
import { resolveMascotMessage } from '../../lib/kids/mascot';

const { width: SW, height: SH } = Dimensions.get('window');

interface WorldPortalTransitionProps {
  fromWorldId: WorldId;
  toWorldId: WorldId;
  mascot?: MascotType;
  onComplete: () => void;
}

/** Magical portal travel between worlds */
export function WorldPortalTransition({ fromWorldId, toWorldId, mascot = 'panda', onComplete }: WorldPortalTransitionProps) {
  const fromWorld = getWorld(fromWorldId);
  const toWorld = getWorld(toWorldId);

  const portalScale = useSharedValue(0);
  const portalRotate = useSharedValue(0);
  const fadeOut = useSharedValue(1);
  const mascotX = useSharedValue(-80);

  useEffect(() => {
    portalScale.value = withSequence(
      withTiming(1.2, { duration: 600, easing: Easing.out(Easing.exp) }),
      withTiming(1, { duration: 300 }),
    );
    portalRotate.value = withTiming(360, { duration: 1800, easing: Easing.linear });
    mascotX.value = withDelay(400, withTiming(SW / 2 - 40, { duration: 800, easing: Easing.inOut(Easing.ease) }));

    const timer = setTimeout(() => {
      fadeOut.value = withTiming(0, { duration: 400 }, (done) => {
        if (done) runOnJS(onComplete)();
      });
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  const portalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: portalScale.value }, { rotate: `${portalRotate.value}deg` }],
    opacity: fadeOut.value,
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: mascotX.value }],
    opacity: fadeOut.value,
  }));

  const screenStyle = useAnimatedStyle(() => ({ opacity: fadeOut.value }));

  return (
    <Animated.View style={[{ flex: 1 }, screenStyle]}>
      <LinearGradient colors={[fromWorld.skyColors[0], toWorld.skyColors[0], toWorld.skyColors[1]]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text className="text-white/80 text-sm font-bold mb-8">{fromWorld.portalEmoji} → {toWorld.portalEmoji}</Text>

        <Animated.View style={[portalStyle, { alignItems: 'center' }]}>
          <View
            style={{
              width: 160,
              height: 160,
              borderRadius: 80,
              borderWidth: 6,
              borderColor: 'rgba(255,255,255,0.6)',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: toWorld.accentColor + '44',
            }}
          >
            <Text style={{ fontSize: 64 }}>{toWorld.portalEmoji}</Text>
          </View>
          <Text className="text-white font-bold text-xl mt-6">{toWorld.title}</Text>
          <Text className="text-white/70 text-sm mt-2 px-8 text-center">{toWorld.storyBeat}</Text>
        </Animated.View>

        <Animated.View style={[mascotStyle, { position: 'absolute', bottom: SH * 0.12, alignItems: 'center' }]}>
          <MascotCharacter type={mascot} state="guiding" size="lg" />
          <Text className="text-white/90 text-xs mt-2 px-6 text-center font-medium">
            {resolveMascotMessage({ mascot, event: 'world_enter', worldId: toWorldId })}
          </Text>
        </Animated.View>

        <Pressable onPress={onComplete} style={{ position: 'absolute', bottom: 48 }}>
          <Text className="text-white/50 text-xs">Atla</Text>
        </Pressable>
      </LinearGradient>
    </Animated.View>
  );
}
