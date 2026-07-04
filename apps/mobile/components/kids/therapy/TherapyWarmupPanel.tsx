import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import { MascotCharacter } from '../mascot/MascotCharacter';
import type { MascotType } from '@logora/shared/types/database';

interface TherapyWarmupPanelProps {
  mascot: MascotType;
  onReady: () => void;
}

const WARMUP_STEPS = [
  { emoji: '😊', text: 'Gülümse ve rahatla!' },
  { emoji: '💨', text: 'Derin nefes al...' },
  { emoji: '👂', text: 'Dikkatli dinle...' },
  { emoji: '🎤', text: 'Hazırsın — başlayalım!' },
];

export function TherapyWarmupPanel({ mascot, onReady }: TherapyWarmupPanelProps) {
  return (
    <View style={styles.wrap}>
      <Animated.View entering={ZoomIn.duration(400)} style={styles.card}>
        <Text style={styles.title}>Isınma 🌟</Text>
        <MascotCharacter type={mascot} state="guiding" size="md" />

        {WARMUP_STEPS.map((step, i) => (
          <Animated.View key={i} entering={FadeIn.delay(i * 200).duration(300)} style={styles.step}>
            <Text style={styles.stepEmoji}>{step.emoji}</Text>
            <Text style={styles.stepText}>{step.text}</Text>
          </Animated.View>
        ))}

        <Pressable onPress={onReady} style={[styles.btn, STORYBOOK_SHADOW.card]}>
          <Text style={styles.btnText}>Hazırım!</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 24, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', color: KIDS_THEME.magic, marginBottom: 12 },
  step: { flexDirection: 'row', alignItems: 'center', width: '100%', marginVertical: 6, paddingHorizontal: 8 },
  stepEmoji: { fontSize: 24, marginRight: 12, width: 32 },
  stepText: { fontSize: 14, color: KIDS_THEME.ink, flex: 1 },
  btn: { backgroundColor: KIDS_THEME.magic, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 40, marginTop: 16 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
