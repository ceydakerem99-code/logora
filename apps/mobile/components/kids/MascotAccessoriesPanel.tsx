import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import type { MascotType } from '@logora/shared/types/database';
import { MASCOT_LABELS, COLORS } from '@logora/shared/constants';
import { MascotCharacter } from './mascot/MascotCharacter';
import { MascotPicker } from './mascot/MascotPicker';
import {
  getAvailableAccessoriesForChild,
  getAccessoryById,
  type EquippedAccessories,
  type AccessorySlot,
  type MascotAccessory,
} from '../../lib/kids/mascot';

interface MascotAccessoriesPanelProps {
  mascot: MascotType;
  childLevel: number;
  equipped: EquippedAccessories;
  inventory: MascotType[];
  onChangeMascot?: (mascot: MascotType) => void;
  onEquip: (slot: AccessorySlot, id: string | undefined) => void;
  showPicker?: boolean;
}

const SLOTS: AccessorySlot[] = ['hat', 'glasses', 'cape', 'backpack', 'crown'];

export function MascotAccessoriesPanel({
  mascot,
  childLevel,
  equipped,
  inventory,
  onChangeMascot,
  onEquip,
  showPicker = false,
}: MascotAccessoriesPanelProps) {
  const available = getAvailableAccessoriesForChild(childLevel, mascot);

  return (
    <View style={styles.wrap}>
      <View style={styles.preview}>
        <MascotCharacter type={mascot} state="happy" size="xl" accessories={equipped} />
        <Text style={styles.mascotName}>{MASCOT_LABELS[mascot]} Maskotu</Text>
        <Text style={styles.levelHint}>Seviye {childLevel} · {available.length} aksesuar</Text>
      </View>

      {showPicker && onChangeMascot && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Maskot Seç</Text>
          <MascotPicker
            selected={mascot}
            onSelect={onChangeMascot}
            childLevel={childLevel}
            unlockedMascots={inventory}
          />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aksesuarlar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.accessoryRow}>
          {SLOTS.map((slot) => {
            const slotItems = available.filter((a: MascotAccessory) => a.slot === slot);
            const equippedId = equipped[slot as keyof EquippedAccessories];
            return (
              <View key={slot} style={styles.slotGroup}>
                <Text style={styles.slotLabel}>{slot}</Text>
                <Pressable
                  onPress={() => onEquip(slot, undefined)}
                  style={[styles.accessoryChip, !equippedId && styles.chipActive]}
                >
                  <Text style={styles.chipEmoji}>—</Text>
                </Pressable>
                {slotItems.map((item: MascotAccessory) => {
                  const active = equippedId === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onEquip(slot, active ? undefined : item.id)}
                      style={[styles.accessoryChip, active && styles.chipActive]}
                    >
                      <Text style={styles.chipEmoji}>{item.emoji}</Text>
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
        {equippedIdList(equipped).map((id) => {
          const a = getAccessoryById(id);
          return a ? (
            <Text key={id} style={styles.equippedLabel}>
              {a.emoji} {a.name}
            </Text>
          ) : null;
        })}
      </View>
    </View>
  );
}

function equippedIdList(e: EquippedAccessories): string[] {
  return Object.values(e).filter(Boolean) as string[];
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  preview: { alignItems: 'center', paddingVertical: 12 },
  mascotName: { fontSize: 16, fontWeight: '700', color: '#374151', marginTop: 8 },
  levelHint: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10 },
  accessoryRow: { gap: 12, paddingBottom: 8 },
  slotGroup: { alignItems: 'center', marginRight: 8 },
  slotLabel: { fontSize: 9, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 },
  accessoryChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: { borderColor: COLORS.primary, backgroundColor: '#EDE9FE' },
  chipEmoji: { fontSize: 20 },
  equippedLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
});
