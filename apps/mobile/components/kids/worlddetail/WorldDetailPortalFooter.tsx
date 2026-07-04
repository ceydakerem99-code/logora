import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { MascotType } from '@logora/shared/types/database';
import type { KidsWorld } from '../../../lib/kids/worlds';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { BouncePressable } from '../home/BouncePressable';
import { HOME } from '../home/homeTheme';

interface WorldDetailPortalFooterProps {
  world: KidsWorld;
  mascot: MascotType;
  message: string;
  locked: boolean;
  onEnter: () => void;
}

export function WorldDetailPortalFooter({
  world,
  mascot,
  message,
  locked,
  onEnter,
}: WorldDetailPortalFooterProps) {
  const spin = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!locked) {
      spin.value = withRepeat(withTiming(360, { duration: 9000 }), -1, false);
      pulse.value = withRepeat(
        withSequence(withTiming(1.04, { duration: 1200 }), withTiming(1, { duration: 1200 })),
        -1,
        true,
      );
    }
  }, [locked]);

  const portalStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={styles.wrap}>
      <View style={styles.portalRow}>
        <View style={styles.mascotCol}>
          <MascotCharacter type={mascot} state={locked ? 'thinking' : 'guiding'} size="md" />
          <Text style={styles.mascotBubble} numberOfLines={3}>{message}</Text>
        </View>

        <Animated.View style={[styles.portalRing, portalStyle]}>
          <LinearGradient
            colors={[world.skyColors[0], world.accentColor, world.skyColors[1]]}
            style={styles.portalGradient}
          >
            <Text style={styles.portalEmoji}>{world.portalEmoji}</Text>
          </LinearGradient>
        </Animated.View>
      </View>

      <Animated.View style={btnStyle}>
        <BouncePressable onPress={onEnter} disabled={locked} scaleTo={0.98}>
          <LinearGradient
            colors={locked ? ['#CBD5E1', '#94A3B8'] : ['#FFE066', HOME.yellow, HOME.yellowDeep]}
            style={styles.enterBtn}
          >
            <Animated.View style={portalStyle}>
              <LinearGradient colors={['#7DD3FC', HOME.lavender, '#A78BFA']} style={styles.portalSmall}>
                <Text style={styles.portalSmallEmoji}>{world.portalEmoji}</Text>
              </LinearGradient>
            </Animated.View>
            <View style={styles.textCol}>
              <Text style={styles.sub}>{locked ? 'Henüz açılmadı' : 'Macera seni bekliyor!'}</Text>
              <Text style={styles.main}>{locked ? 'Dünya Kilitli' : 'DÜNYAYA GİR'}</Text>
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
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  portalRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  mascotCol: { flex: 1 },
  mascotBubble: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '700',
    color: HOME.ink,
    lineHeight: 18,
    backgroundColor: HOME.lavenderSoft,
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
  },
  portalRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    padding: 4,
    backgroundColor: HOME.white,
    shadowColor: HOME.lavenderDeep,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  portalGradient: {
    flex: 1,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalEmoji: { fontSize: 32 },
  enterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 32,
    gap: 14,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  portalSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: HOME.white,
  },
  portalSmallEmoji: { fontSize: 22 },
  textCol: { flex: 1 },
  sub: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    marginBottom: 2,
  },
  main: {
    fontSize: 20,
    fontWeight: '900',
    color: HOME.white,
    letterSpacing: 0.5,
  },
  arrowCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: { fontSize: 20, fontWeight: '900', color: HOME.lavenderDeep },
});
