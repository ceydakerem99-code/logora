import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface SessionSummaryActionsProps {
  onReplay: () => void;
  onContinue: () => void;
  onGoHome: () => void;
}

export function SessionSummaryActions({ onReplay, onContinue, onGoHome }: SessionSummaryActionsProps) {
  return (
    <Animated.View entering={FadeInUp.delay(1300).duration(400)} style={styles.wrap}>
      <Pressable onPress={onContinue} style={styles.primaryBtn}>
        <LinearGradient colors={['#6C63FF', '#5548E6']} style={styles.primaryGradient}>
          <Text style={styles.primaryText}>Devam et</Text>
        </LinearGradient>
      </Pressable>

      <View style={styles.secondaryRow}>
        <Pressable onPress={onReplay} style={styles.secondaryBtn}>
          <Text style={styles.secondaryText}>Tekrar oyna</Text>
        </Pressable>
        <Pressable onPress={onGoHome} style={styles.secondaryBtn}>
          <Text style={styles.secondaryText}>Ana sayfa</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  primaryBtn: { borderRadius: 18, overflow: 'hidden', marginBottom: 10 },
  primaryGradient: { paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '900' },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: { fontSize: 15, fontWeight: '800', color: '#4F46E5' },
});
