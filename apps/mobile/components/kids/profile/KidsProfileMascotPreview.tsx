import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories } from '../../../lib/kids/mascot';

interface KidsProfileMascotPreviewProps {
  mascot: MascotType;
  equipped: EquippedAccessories;
  onCustomize: () => void;
}

export function KidsProfileMascotPreview({ mascot, equipped, onCustomize }: KidsProfileMascotPreviewProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Maskotum</Text>
      <LinearGradient colors={['#F5F3FF', '#EDE9FE', '#DDD6FE']} style={styles.stage}>
        <MascotCharacter type={mascot} state="happy" size="xl" accessories={equipped} showShadow />
      </LinearGradient>
      <Pressable onPress={onCustomize} style={styles.btnWrap}>
        <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.btn}>
          <Text style={styles.btnText}>✨ Özelleştir</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#5B21B6', alignSelf: 'flex-start', marginBottom: SPACING.md },
  stage: {
    width: '100%',
    minHeight: 180,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    borderWidth: 2,
    borderColor: '#C4B5FD',
  },
  btnWrap: { marginTop: SPACING.md, alignSelf: 'stretch' },
  btn: {
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  btnText: { fontSize: 16, fontWeight: '900', color: '#fff' },
});
