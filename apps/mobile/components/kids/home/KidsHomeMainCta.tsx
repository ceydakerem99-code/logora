import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from './BouncePressable';
import { HOME } from './homeTheme';

interface KidsHomeMainCtaProps {
  onPress: () => void;
}

export function KidsHomeMainCta({ onPress }: KidsHomeMainCtaProps) {
  const pulse = useSharedValue(1);
  const glow = useSharedValue(0.45);
  const portalSpin = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.015, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    glow.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 1200 }), withTiming(0.35, { duration: 1200 })),
      -1,
      true,
    );
    portalSpin.value = withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1, false);
  }, []);

  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const portalStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${portalSpin.value}deg` }] }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.glowRing, glowStyle]} />
      <Animated.View style={btnStyle}>
        <BouncePressable onPress={onPress} scaleTo={0.98}>
          <LinearGradient
            colors={['#FFE066', HOME.yellow, HOME.yellowDeep]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.btn}
          >
            <Animated.View style={portalStyle}>
              <LinearGradient colors={['#7DD3FC', HOME.lavender, '#A78BFA']} style={styles.portal}>
                <Text style={styles.portalEmoji}>🌀</Text>
              </LinearGradient>
            </Animated.View>

            <View style={styles.textCol}>
              <Text style={styles.sub}>Macera devam ediyor!</Text>
              <Text style={styles.main}>DEVAM ET</Text>
            </View>

            <View style={styles.arrowCircle}>
              <Text style={styles.arrow}>→</Text>
            </View>
          </LinearGradient>
        </BouncePressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 22,
  },
  glowRing: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    bottom: 0,
    borderRadius: 32,
    backgroundColor: HOME.yellow,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 32,
    gap: 14,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#F59E0B',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  portal: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: HOME.white,
  },
  portalEmoji: { fontSize: 26 },
  textCol: { flex: 1 },
  sub: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    marginBottom: 2,
  },
  main: {
    fontSize: 22,
    fontWeight: '900',
    color: HOME.white,
    letterSpacing: 1,
  },
  arrowCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: { fontSize: 22, fontWeight: '900', color: HOME.lavenderDeep },
});
