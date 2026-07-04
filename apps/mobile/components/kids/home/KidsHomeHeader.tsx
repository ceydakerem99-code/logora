import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { BouncePressable } from './BouncePressable';
import { SPACING, RADIUS, TYPOGRAPHY, SHADOW } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import { getMascotPersonality } from '../../../lib/kids/mascot';

interface KidsHomeHeaderProps {
  childName: string;
  streak: number;
  mascot?: MascotType;
  avatarInitial?: string;
}

export function KidsHomeHeader({ childName, streak, mascot = 'lion', avatarInitial }: KidsHomeHeaderProps) {
  const router = useRouter();
  const personality = getMascotPersonality(mascot);
  const peek = useSharedValue(0);

  useEffect(() => {
    peek.value = withRepeat(
      withSequence(withTiming(-4, { duration: 1200 }), withTiming(0, { duration: 1200 })),
      -1,
      true
    );
  }, []);

  const mascotPeek = useAnimatedStyle(() => ({
    transform: [{ translateY: peek.value }, { rotate: '-8deg' }],
  }));

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['#9B8CFF', '#6C63FF', '#8B7CF8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.row}>
          <View style={styles.avatarRing}>
            <LinearGradient colors={['#FFD93D', '#FFB300']} style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarInitial ?? childName[0]?.toUpperCase() ?? 'E'}</Text>
            </LinearGradient>
          </View>

          <View style={styles.center}>
            <Text style={styles.greeting}>Tekrar hoş geldin, {childName}!</Text>
            <View style={styles.streakPill}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakText}>{streak} Gün Serisi</Text>
            </View>
          </View>

          <BouncePressable onPress={() => router.push('/(child)/settings' as any)} style={styles.settingsBtn}>
            <Ionicons name="settings-sharp" size={22} color="#fff" />
          </BouncePressable>
        </View>

        <Animated.View style={[styles.mascotPeek, mascotPeek]}>
          <Text style={styles.mascotEmoji}>{personality.emoji}</Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 120, ...SHADOW.glow },
  gradient: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarRing: {
    padding: 3,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarText: { fontSize: 22, fontWeight: '900', color: '#fff' },
  center: { flex: 1 },
  greeting: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.2,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.sm,
    gap: 4,
  },
  streakEmoji: { fontSize: 14 },
  streakText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  mascotPeek: {
    position: 'absolute',
    right: SPACING.xl + 8,
    bottom: -8,
  },
  mascotEmoji: { fontSize: 44 },
});
