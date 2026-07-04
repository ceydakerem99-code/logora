import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { MascotCharacter } from '../kids/mascot/MascotCharacter';
import type { MascotType } from '@logora/shared/types/database';
import { COLORS } from '@logora/shared/constants';

interface ScreenTimeSoftExitProps {
  mascot: MascotType;
  childName: string;
  onExit: () => void;
}

export function ScreenTimeSoftExit({ mascot, childName, onExit }: ScreenTimeSoftExitProps) {
  return (
    <View style={styles.overlay}>
      <Animated.View entering={FadeIn.duration(500)} style={styles.card}>
        <MascotCharacter type={mascot} state="sad" size="lg" />
        <Text style={styles.title}>Bugünlük macera bitti! 🌙</Text>
        <Text style={styles.body}>
          {childName}, harika çalıştın! Ekran süresi doldu ama ilerlemen kaydedildi. Yarın yeni maceralar seni bekliyor!
        </Text>
        <Pressable onPress={onExit} style={styles.btn}>
          <Text style={styles.btnText}>Ebeveyn Paneline Dön</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(109,40,217,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 9999,
  },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 28, alignItems: 'center', width: '100%', maxWidth: 340 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#374151', marginTop: 12, textAlign: 'center' },
  body: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginTop: 12 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 32, marginTop: 20 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
