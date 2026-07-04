import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PARENT } from '../parentTheme';

interface ActionItem {
  id: string;
  emoji: string;
  label: string;
  sub: string;
  colors: [string, string];
  onPress: () => void;
}

interface ParentQuickActionsProps {
  actions: ActionItem[];
}

export function ParentQuickActions({ actions }: ParentQuickActionsProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Hızlı Erişim</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <Pressable key={action.id} onPress={action.onPress} style={styles.tileWrap}>
            <LinearGradient colors={action.colors} style={styles.tile}>
              <Text style={styles.emoji}>{action.emoji}</Text>
              <Text style={styles.label}>{action.label}</Text>
              <Text style={styles.sub} numberOfLines={1}>{action.sub}</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export type { ActionItem };

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 17, fontWeight: '900', color: PARENT.ink, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tileWrap: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: PARENT.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  tile: {
    padding: 16,
    minHeight: 110,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  emoji: { fontSize: 28, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '900', color: PARENT.ink },
  sub: { fontSize: 11, fontWeight: '600', color: PARENT.inkSoft, marginTop: 2 },
});
