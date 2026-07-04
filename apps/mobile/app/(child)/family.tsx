import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

const FAMILY = [
  { name: 'Anne', emoji: '👩', lastActive: 'Bugün' },
  { name: 'Baba', emoji: '👨', lastActive: 'Dün' },
];

export default function FamilyScreen() {
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Ailem</Text>
      <Text style={styles.sub}>Bağlı aile üyelerin</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {FAMILY.map((m) => (
          <View key={m.name} style={styles.memberCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>{m.emoji}</Text>
            </View>
            <View style={styles.memberBody}>
              <Text style={styles.memberName}>{m.name}</Text>
              <Text style={styles.memberStatus}>Son giriş: {m.lastActive}</Text>
            </View>
          </View>
        ))}

        <Pressable style={styles.addBtn}>
          <Text style={styles.addIcon}>+</Text>
          <Text style={styles.addText}>Yeni Aile Üyesi Ekle</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  sub: { fontSize: 13, color: CHILD_UI.textMuted, paddingHorizontal: 16, marginBottom: 16, fontWeight: '600' },
  list: { padding: 16 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: CHILD_UI.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CHILD_UI.border,
    ...CHILD_UI.cardShadow,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: CHILD_UI.yellowBg, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarEmoji: { fontSize: 28 },
  memberBody: { flex: 1 },
  memberName: { fontSize: 17, fontWeight: '800', color: CHILD_UI.text },
  memberStatus: { fontSize: 12, color: CHILD_UI.textMuted, marginTop: 4, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CHILD_UI.purple,
    borderRadius: CHILD_UI.radius,
    paddingVertical: 18,
    marginTop: 8,
    gap: 8,
    ...CHILD_UI.shadow,
  },
  addIcon: { color: '#fff', fontSize: 24, fontWeight: '300' },
  addText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
