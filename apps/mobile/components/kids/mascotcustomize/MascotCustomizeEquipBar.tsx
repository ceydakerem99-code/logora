import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { CustomizeItemView } from './mascotCustomizeUtils';

interface MascotCustomizeEquipBarProps {
  selected: CustomizeItemView | null;
  isEquipped: boolean;
  loading?: boolean;
  onAction: () => void;
}

export function MascotCustomizeEquipBar({ selected, isEquipped, loading, onAction }: MascotCustomizeEquipBarProps) {
  const locked = selected ? !selected.unlocked : true;
  const label = !selected
    ? 'Bir eşya seç'
    : isEquipped
      ? 'Giyildi ✓'
      : locked
        ? selected.levelLocked
          ? `${selected.unlockLevel}. seviyeye ulaş`
          : `Aç · ${selected.cost} 🪙`
        : selected.slot
          ? 'Giydir'
          : 'Emote ayarla';

  const colors: [string, string] = isEquipped
    ? ['#86EFAC', '#22C55E']
    : locked
      ? ['#C4B5FD', '#8B5CF6']
      : ['#A78BFA', '#7C3AED'];

  return (
    <View style={styles.wrap}>
      <Pressable onPress={onAction} disabled={!selected || isEquipped || loading} style={styles.btnWrap}>
        <LinearGradient colors={colors} style={[styles.btn, (!selected || isEquipped) && styles.btnMuted]}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>{label}</Text>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    paddingTop: SPACING.sm,
    backgroundColor: '#FFFFFFCC',
    borderTopWidth: 2,
    borderTopColor: '#E9D5FF',
  },
  btnWrap: { borderRadius: RADIUS.xl, overflow: 'hidden' },
  btn: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  btnMuted: { opacity: 0.65 },
  btnText: { fontSize: 17, fontWeight: '900', color: '#fff' },
});
