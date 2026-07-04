import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { BouncePressable } from './BouncePressable';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOW } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import { getMascotPersonality } from '../../../lib/kids/mascot';

interface KidsHomeAdventureCardProps {
  worldTitle: string;
  worldEmoji: string;
  skyColors: [string, string, string?];
  nextMission: string;
  mascot?: MascotType;
  onContinue: () => void;
}

export function KidsHomeAdventureCard({
  worldTitle,
  worldEmoji,
  skyColors,
  nextMission,
  mascot = 'lion',
  onContinue,
}: KidsHomeAdventureCardProps) {
  const personality = getMascotPersonality(mascot);
  const portalGlow = useSharedValue(0.6);
  const mascotFloat = useSharedValue(0);

  useEffect(() => {
    portalGlow.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.5, { duration: 900 })),
      -1,
      true
    );
    mascotFloat.value = withRepeat(
      withSequence(withTiming(-8, { duration: 1400 }), withTiming(0, { duration: 1400 })),
      -1,
      true
    );
  }, []);

  const portalStyle = useAnimatedStyle(() => ({ opacity: portalGlow.value }));
  const mascotStyle = useAnimatedStyle(() => ({ transform: [{ translateY: mascotFloat.value }] }));

  return (
    <View style={[styles.wrap, SHADOW.card]}>
      <LinearGradient colors={skyColors.filter(Boolean) as string[]} style={styles.preview}>
        <Text style={styles.worldSceneEmoji}>{worldEmoji}</Text>
        <Text style={styles.sceneDecor}>🌲</Text>
        <Text style={[styles.sceneDecor, { right: 24, left: undefined }]}>🏰</Text>

        <Animated.View style={[styles.portal, portalStyle]}>
          <LinearGradient colors={['#FFD93D', '#6C63FF', '#9B8CFF']} style={styles.portalInner}>
            <Text style={styles.portalEmoji}>🌀</Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={[styles.mascotStand, mascotStyle]}>
          <Text style={styles.mascotLarge}>{personality.emoji}</Text>
        </Animated.View>
      </LinearGradient>

      <View style={styles.body}>
        <Text style={TYPOGRAPHY.h2}>{worldTitle}</Text>
        <Text style={[TYPOGRAPHY.caption, { marginTop: SPACING.xs, marginBottom: SPACING.lg }]}>
          Sıradaki görev: {nextMission}
        </Text>

        <BouncePressable onPress={onContinue} style={styles.ctaWrap}>
          <LinearGradient
            colors={['#6C63FF', '#9B8CFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cta}
          >
            <Text style={styles.ctaText}>Devam Et</Text>
            <Text style={styles.ctaArrow}>→</Text>
          </LinearGradient>
        </BouncePressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
    backgroundColor: '#fff',
  },
  preview: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: SPACING.xl,
  },
  worldSceneEmoji: { fontSize: 56, position: 'absolute', top: 40 },
  sceneDecor: { position: 'absolute', bottom: 60, left: 24, fontSize: 32, opacity: 0.7 },
  portal: {
    position: 'absolute',
    right: SPACING.xl,
    bottom: SPACING.lg,
  },
  portalInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    ...SHADOW.glow,
  },
  portalEmoji: { fontSize: 32 },
  mascotStand: { position: 'absolute', left: SPACING.xl, bottom: SPACING.md },
  mascotLarge: { fontSize: 72 },
  body: { padding: SPACING.xl, backgroundColor: '#fff' },
  ctaWrap: { borderRadius: RADIUS.button, overflow: 'hidden', ...SHADOW.soft },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: SPACING.sm,
  },
  ctaText: { color: '#fff', fontSize: 18, fontWeight: '900', letterSpacing: 0.3 },
  ctaArrow: { color: '#FFD93D', fontSize: 22, fontWeight: '900' },
});
