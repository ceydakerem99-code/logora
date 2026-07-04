import { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter, useRootNavigationState } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { resolvePostAuthRoute } from '@logora/shared/auth';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';

const MASCOTS = [
  { emoji: '🐼', label: 'Panda' },
  { emoji: '🦊', label: 'Tilki' },
  { emoji: '🦉', label: 'Baykuş' },
  { emoji: '🐰', label: 'Tavşan' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const { session, profile, isOnboarded, therapistVerified } = useAuthStore();

  useEffect(() => {
    if (!rootNavigationState?.key || !session || !profile) return;
    router.replace(resolvePostAuthRoute({
      role: profile.role,
      isOnboarded,
      therapistVerified,
    }) as any);
  }, [rootNavigationState?.key, session, profile, isOnboarded, therapistVerified]);

  return (
    <LinearGradient colors={['#A78BFA', '#7C3AED', '#5B21B6', '#4C1D95']} style={styles.gradient}>
      <StatusBar style="light" />
      <View style={styles.content}>
        {/* Mascot diamond arrangement */}
        <View style={styles.mascotArea}>
          <View style={styles.mascotRow}>
            <View style={styles.mascotCircle}>
              <Text style={styles.mascotEmoji}>{MASCOTS[0].emoji}</Text>
            </View>
          </View>
          <View style={styles.mascotMiddleRow}>
            <View style={styles.mascotCircle}>
              <Text style={styles.mascotEmoji}>{MASCOTS[1].emoji}</Text>
            </View>
            <View style={styles.logoCircle}>
              <Text style={styles.logoCircleText}>L</Text>
            </View>
            <View style={styles.mascotCircle}>
              <Text style={styles.mascotEmoji}>{MASCOTS[2].emoji}</Text>
            </View>
          </View>
          <View style={styles.mascotRow}>
            <View style={styles.mascotCircle}>
              <Text style={styles.mascotEmoji}>{MASCOTS[3].emoji}</Text>
            </View>
          </View>
        </View>

        {/* Branding */}
        <Text style={styles.title}>LOGORA</Text>
        <Text style={styles.subtitle}>Konuşma Terapisi Platformu</Text>
        <Text style={styles.description}>
          Konuşma, gelişim, iletişim.{'\n'}Logora ile daha güçlü!
        </Text>

        {/* Buttons */}
        <View style={styles.buttonArea}>
          <Pressable
            onPress={() => router.push('/(auth)/role-select')}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          >
            <Text style={styles.primaryBtnText}>Kayıt Ol</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(auth)/login')}
            style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
          >
            <Text style={styles.outlineBtnText}>Giriş Yap</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  mascotArea: {
    alignItems: 'center',
    marginBottom: 36,
  },
  mascotRow: {
    alignItems: 'center',
  },
  mascotMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    gap: 10,
  },
  mascotCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  mascotEmoji: {
    fontSize: 30,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  logoCircleText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 28,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
    marginBottom: 4,
    letterSpacing: 1,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 48,
    paddingHorizontal: 8,
  },
  buttonArea: {
    width: '100%',
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#7C3AED',
    fontWeight: 'bold',
    fontSize: 17,
  },
  outlineBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  outlineBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 17,
  },
  pressed: {
    opacity: 0.85,
  },
});
