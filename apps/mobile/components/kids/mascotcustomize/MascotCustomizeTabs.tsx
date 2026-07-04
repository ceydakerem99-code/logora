import { View, ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import { CUSTOMIZE_TABS, type CustomizeCategory } from './mascotCustomizeUtils';

interface MascotCustomizeTabsProps {
  active: CustomizeCategory;
  onSelect: (tab: CustomizeCategory) => void;
}

export function MascotCustomizeTabs({ active, onSelect }: MascotCustomizeTabsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {CUSTOMIZE_TABS.map((tab) => {
        const selected = active === tab.id;
        return (
          <Pressable key={tab.id} onPress={() => onSelect(tab.id)} style={styles.tabWrap}>
            {selected ? (
              <LinearGradient colors={['#A78BFA', '#8B5CF6']} style={styles.tabActive}>
                <Text style={styles.tabEmoji}>{tab.emoji}</Text>
                <Text style={styles.tabLabelActive}>{tab.label}</Text>
              </LinearGradient>
            ) : (
              <View style={styles.tabIdle}>
                <Text style={styles.tabEmoji}>{tab.emoji}</Text>
                <Text style={styles.tabLabel}>{tab.label}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: SPACING.lg, gap: SPACING.sm, paddingVertical: SPACING.sm },
  tabWrap: { borderRadius: RADIUS.lg, overflow: 'hidden' },
  tabActive: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    minWidth: 78,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: '#FFFFFF66',
  },
  tabIdle: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    minWidth: 78,
    backgroundColor: '#FFFFFFAA',
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  tabEmoji: { fontSize: 20, marginBottom: 2 },
  tabLabel: { fontSize: 10, fontWeight: '800', color: '#7C3AED' },
  tabLabelActive: { fontSize: 10, fontWeight: '900', color: '#fff' },
});
