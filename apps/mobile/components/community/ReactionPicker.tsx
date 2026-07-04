import { View, Text, Pressable, StyleSheet, Modal } from 'react-native';
import { REACTION_LABELS, type CommunityReactionType } from '@logora/shared/community';
import { COMMUNITY_THEME } from './theme';

interface ReactionPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (reaction: CommunityReactionType) => void;
  activeReactions?: CommunityReactionType[];
}

const REACTIONS = Object.keys(REACTION_LABELS) as CommunityReactionType[];

export function ReactionPicker({ visible, onClose, onSelect, activeReactions = [] }: ReactionPickerProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Tepki Ver</Text>
          <View style={styles.row}>
            {REACTIONS.map((r) => {
              const active = activeReactions.includes(r);
              return (
                <Pressable
                  key={r}
                  onPress={() => { onSelect(r); onClose(); }}
                  style={[styles.btn, active && styles.btnActive]}
                >
                  <Text style={styles.emoji}>{REACTION_LABELS[r].emoji}</Text>
                  <Text style={styles.label}>{REACTION_LABELS[r].label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  title: { fontSize: 16, fontWeight: '800', color: COMMUNITY_THEME.text, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  btn: { alignItems: 'center', padding: 12, borderRadius: 16, minWidth: 72 },
  btnActive: { backgroundColor: COMMUNITY_THEME.primaryLight },
  emoji: { fontSize: 28, marginBottom: 4 },
  label: { fontSize: 11, fontWeight: '600', color: COMMUNITY_THEME.textSecondary },
});
