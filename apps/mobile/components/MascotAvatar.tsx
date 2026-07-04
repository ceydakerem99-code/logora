import type { MascotType } from '@logora/shared/types/database';
import { MASCOT_LABELS } from '@logora/shared/constants';
import { View, Text, StyleSheet } from 'react-native';
import { MascotCharacter } from './kids/mascot/MascotCharacter';
import type { MascotState, EquippedAccessories } from '../lib/kids/mascot';
import { useMascotStore } from '../stores/mascotStore';

interface MascotAvatarProps {
  type: MascotType;
  level?: number;
  size?: 'sm' | 'md' | 'lg';
  state?: MascotState;
  accessories?: EquippedAccessories;
  showLabel?: boolean;
}

export default function MascotAvatar({
  type,
  level,
  size = 'md',
  state = 'idle',
  accessories,
  showLabel = true,
}: MascotAvatarProps) {
  const storeEquipped = useMascotStore((s) => s.equipped);
  const equipped = accessories ?? storeEquipped;

  return (
    <View style={styles.wrap}>
      <MascotCharacter type={type} state={state} size={size} accessories={equipped} />
      {level !== undefined && (
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Seviye {level}</Text>
        </View>
      )}
      {showLabel && <Text style={styles.label}>{MASCOT_LABELS[type]}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  levelBadge: {
    marginTop: 6,
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  levelText: { fontSize: 11, fontWeight: '700', color: '#7C3AED' },
  label: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
});
