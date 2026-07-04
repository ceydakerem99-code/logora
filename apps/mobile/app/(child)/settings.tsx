import { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useChildStore } from '../../stores/childStore';
import { useRewardStore } from '../../stores/rewardStore';
import { ChildTopBar } from '../../components/kids/ui/ChildTopBar';
import { ChildModeParentExitBanner } from '../../components/ChildModeActions';
import { CHILD_UI } from '../../components/kids/ui/ChildDesignSystem';

export default function SettingsScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { unlockedBadges, stats } = useRewardStore();
  const [sound, setSound] = useState(true);
  const [mic, setMic] = useState(true);
  const [reminders, setReminders] = useState(true);
  const coins = activeChild?.coins ?? 230;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ChildTopBar streak={stats.currentStreak} stars={unlockedBadges.length} coins={coins} />
      <Text style={styles.title}>Ayarlar</Text>

      <ScrollView contentContainerStyle={styles.content}>
        <ChildModeParentExitBanner />

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Ses</Text>
          <Switch value={sound} onValueChange={setSound} trackColor={{ true: CHILD_UI.purple }} />
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Mikrofon</Text>
          <Switch value={mic} onValueChange={setMic} trackColor={{ true: CHILD_UI.purple }} />
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Hatırlatmalar</Text>
          <Switch value={reminders} onValueChange={setReminders} trackColor={{ true: CHILD_UI.purple }} />
        </View>

        <Pressable onPress={() => router.push('/(child)/profile')} style={styles.linkRow}>
          <Text style={styles.linkText}>Karakter / Maskot Özelleştirme</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(child)/voice-archive')} style={styles.linkRow}>
          <Text style={styles.linkText}>Ses Kayıt Arşivi</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(child)/quests')} style={styles.linkRow}>
          <Text style={styles.linkText}>Günlük Hedef</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(child)/parent-approval')} style={styles.linkRow}>
          <Text style={styles.linkText}>Ebeveyn İstek Onayı</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  title: { fontSize: 24, fontWeight: '800', color: CHILD_UI.text, paddingHorizontal: 16, marginTop: 8 },
  content: { padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: CHILD_UI.border,
  },
  rowLabel: { fontSize: 15, fontWeight: '700', color: CHILD_UI.text },
  linkRow: {
    backgroundColor: CHILD_UI.purpleLight,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  linkText: { fontSize: 14, fontWeight: '700', color: CHILD_UI.purple },
});
