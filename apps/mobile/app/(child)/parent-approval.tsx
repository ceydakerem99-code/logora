import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

export default function ParentApprovalScreen() {
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Ebeveyn Onayı</Text>

      <View style={styles.modal}>
        <Text style={styles.emoji}>🚗</Text>
        <Text style={styles.itemName}>Oyuncak Araba</Text>
        <Text style={styles.price}>300 🪙</Text>
        <Text style={styles.question}>Bu ödülü almak için ebeveyn onayı gerekiyor.</Text>
        <View style={styles.actions}>
          <Pressable style={styles.rejectBtn}>
            <Text style={styles.rejectText}>Reddet</Text>
          </Pressable>
          <Pressable style={styles.approveBtn}>
            <Text style={styles.approveText}>Onayla</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  modal: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: CHILD_UI.radiusLg,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CHILD_UI.border,
    ...CHILD_UI.shadow,
  },
  emoji: { fontSize: 64, marginBottom: 12 },
  itemName: { fontSize: 20, fontWeight: '800', color: CHILD_UI.text },
  price: { fontSize: 16, fontWeight: '700', color: CHILD_UI.purple, marginTop: 4 },
  question: { fontSize: 14, color: CHILD_UI.textSecondary, textAlign: 'center', marginTop: 16, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24, width: '100%' },
  rejectBtn: { flex: 1, paddingVertical: 14, borderRadius: 16, borderWidth: 2, borderColor: CHILD_UI.border, alignItems: 'center' },
  rejectText: { fontWeight: '800', color: CHILD_UI.textMuted },
  approveBtn: { flex: 1, paddingVertical: 14, borderRadius: 16, backgroundColor: CHILD_UI.green, alignItems: 'center' },
  approveText: { fontWeight: '800', color: '#fff' },
});
