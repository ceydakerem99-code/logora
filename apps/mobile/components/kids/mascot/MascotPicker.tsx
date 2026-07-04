import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { MascotType } from '@logora/shared/types/database';
import { MASCOT_LABELS } from '@logora/shared/constants';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import {
  getMascotPersonality,
  isMascotUnlocked,
  type MascotState,
} from '../../../lib/kids/mascot';
import { MascotCharacter } from './MascotCharacter';

interface MascotPickerProps {
  selected: MascotType;
  onSelect: (mascot: MascotType) => void;
  childLevel?: number;
  unlockedMascots?: MascotType[];
}

const ALL: MascotType[] = ['lion', 'rabbit', 'panda', 'fox', 'owl'];

export function MascotPicker({
  selected,
  onSelect,
  childLevel = 1,
  unlockedMascots,
}: MascotPickerProps) {
  return (
    <View style={styles.grid}>
      {ALL.map((id) => {
        const p = getMascotPersonality(id);
        const unlocked = unlockedMascots
          ? unlockedMascots.includes(id)
          : isMascotUnlocked(id, childLevel);
        const isSelected = selected === id;

        return (
          <Pressable
            key={id}
            onPress={() => unlocked && onSelect(id)}
            disabled={!unlocked}
            style={[
              styles.card,
              STORYBOOK_SHADOW.card,
              isSelected && { borderColor: p.accentColor, borderWidth: 3 },
              !unlocked && styles.locked,
            ]}
          >
            <MascotCharacter
              type={id}
              state={(isSelected ? 'happy' : 'idle') as MascotState}
              size="md"
              showShadow={false}
            />
            <Text style={[styles.label, { color: isSelected ? p.accentColor : KIDS_THEME.ink }]}>
              {MASCOT_LABELS[id]}
            </Text>
            <Text style={styles.desc} numberOfLines={2}>
              {unlocked ? p.description : `Seviye ${p.unlockLevel}'de açılır`}
            </Text>
            {!unlocked && <Text style={styles.lock}>🔒</Text>}
            {isSelected && <Text style={styles.check}>✓</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  card: {
    width: '47%',
    backgroundColor: KIDS_THEME.paper,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  locked: { opacity: 0.55 },
  label: { fontWeight: '700', fontSize: 14, marginTop: 4 },
  desc: { fontSize: 10, color: KIDS_THEME.inkSoft, textAlign: 'center', marginTop: 4, lineHeight: 14 },
  lock: { position: 'absolute', top: 8, right: 10, fontSize: 16 },
  check: {
    position: 'absolute',
    top: 8,
    left: 10,
    fontSize: 16,
    fontWeight: '700',
    color: KIDS_THEME.success,
  },
});
