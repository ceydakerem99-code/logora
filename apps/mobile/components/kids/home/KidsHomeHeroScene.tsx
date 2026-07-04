import { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories } from '../../../lib/kids/mascot';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { HOME, MASCOT_GREETINGS } from './homeTheme';

const { width } = Dimensions.get('window');
const SCENE_WIDTH = width - 40;

interface KidsHomeHeroSceneProps {
  mascot: MascotType;
  greeting?: string;
  accessories?: EquippedAccessories;
}

export function KidsHomeHeroScene({ mascot, accessories, greeting }: KidsHomeHeroSceneProps) {
  const message = greeting ?? MASCOT_GREETINGS[1];

  const mascotFloat = useSharedValue(0);
  const bubbleScale = useSharedValue(1);
  const glow = useSharedValue(0.5);

  useEffect(() => {
    mascotFloat.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    bubbleScale.value = withRepeat(
      withSequence(withTiming(1.03, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1,
      true,
    );
    glow.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 1600 }), withTiming(0.4, { duration: 1600 })),
      -1,
      true,
    );
  }, []);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: mascotFloat.value }, { scale: 1.05 }],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({ transform: [{ scale: bubbleScale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <View style={styles.wrap}>
      <View style={styles.scene}>
        <LinearGradient
          colors={['#BAE6FD', '#EDE9FE', '#FBCFE8']}
          style={StyleSheet.absoluteFill}
        />

        <Animated.View style={[styles.sunGlow, glowStyle]} />
        <Text style={styles.cloudL}>☁️</Text>
        <Text style={styles.cloudR}>☁️</Text>
        <Text style={styles.castle}>🏰</Text>
        <Text style={styles.path}>🛤️</Text>
        <Text style={styles.treeL}>🌲</Text>
        <Text style={styles.treeR}>🌳</Text>
        <Text style={styles.sparkle1}>✨</Text>
        <Text style={styles.sparkle2}>⭐</Text>

        <LinearGradient
          colors={['transparent', '#86EFAC99', '#4ADE80']}
          style={styles.hills}
        />

        <Animated.View style={[styles.mascotWrap, mascotStyle]}>
          <MascotCharacter
            type={mascot}
            state="happy"
            size="xl"
            accessories={accessories}
            showShadow
          />
        </Animated.View>

        <Animated.View style={[styles.bubble, bubbleStyle]}>
          <Text style={styles.bubbleText}>{message}</Text>
          <View style={styles.bubbleTail} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: HOME.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  scene: {
    height: 260,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    width: SCENE_WIDTH,
  },
  sunGlow: {
    position: 'absolute',
    top: 50,
    left: SCENE_WIDTH * 0.08,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: HOME.yellow,
  },
  cloudL: { position: 'absolute', top: 20, left: 12, fontSize: 30, opacity: 0.9 },
  cloudR: { position: 'absolute', top: 36, right: 16, fontSize: 24, opacity: 0.75 },
  castle: {
    position: 'absolute',
    top: 58,
    right: SCENE_WIDTH * 0.08,
    fontSize: 52,
    opacity: 0.95,
  },
  path: { position: 'absolute', bottom: 52, left: SCENE_WIDTH * 0.35, fontSize: 28, opacity: 0.5 },
  treeL: { position: 'absolute', bottom: 44, left: 16, fontSize: 34 },
  treeR: { position: 'absolute', bottom: 40, right: 20, fontSize: 30 },
  sparkle1: { position: 'absolute', top: 88, left: 32, fontSize: 16 },
  sparkle2: { position: 'absolute', top: 110, right: 70, fontSize: 14 },
  hills: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 84,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
  },
  mascotWrap: {
    marginBottom: 16,
    marginRight: 40,
    zIndex: 2,
  },
  bubble: {
    position: 'absolute',
    top: 28,
    right: 16,
    maxWidth: SCENE_WIDTH * 0.48,
    backgroundColor: HOME.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: HOME.lavenderSoft,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    zIndex: 3,
  },
  bubbleText: {
    fontSize: 13,
    fontWeight: '800',
    color: HOME.ink,
    lineHeight: 18,
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -8,
    left: 18,
    width: 14,
    height: 14,
    backgroundColor: HOME.white,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: HOME.lavenderSoft,
    transform: [{ rotate: '45deg' }],
  },
});
