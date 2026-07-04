import { useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, Switch, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import { COLORS } from '@logora/shared/constants';

export default function RewardsControlScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { loadForChild, getSettings, updateRewardControl } = useParentControlStore();

  useEffect(() => {
    if (activeChild) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  if (!activeChild) return null;
  const rc = getSettings(activeChild.id).rewardControl;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>Ödül Yönetimi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.coinCard}>
          <Text style={styles.coinEmoji}>🪙</Text>
          <Text style={styles.coinVal}>{activeChild.coins}</Text>
          <Text style={styles.coinLabel}>Mevcut jeton bakiyesi</Text>
        </View>

        <View style={styles.card}>
          {[
            { key: 'requirePurchaseApproval', label: 'Satın alma onayı gerekli', sub: 'Her harcama ebeveyne bildirilir' },
            { key: 'allowPhysicalRewards', label: 'Fiziksel ödüllere izin ver', sub: 'Gerçek ürün ödülleri' },
            { key: 'allowSponsorRewards', label: 'Sponsor ödüllerini göster', sub: 'Marka iş birlikleri' },
            { key: 'parentApprovalRequired', label: 'Ödül kullanımı için onay', sub: 'Güvenli mod' },
          ].map(({ key, label, sub }) => (
            <View key={key} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.sub}>{sub}</Text>
              </View>
              <Switch
                value={(rc as any)[key]}
                onValueChange={(v) => updateRewardControl(activeChild.id, { [key]: v })}
                trackColor={{ false: '#E5E7EB', true: COLORS.primaryLight }}
                thumbColor={(rc as any)[key] ? COLORS.primary : '#fff'}
              />
            </View>
          ))}
        </View>

        <Text style={styles.limitLabel}>Günlük max jeton harcama: {rc.maxDailyCoinSpend}</Text>
        <View style={styles.limits}>
          {[50, 100, 200, 500].map((n) => (
            <Pressable
              key={n}
              onPress={() => updateRewardControl(activeChild.id, { maxDailyCoinSpend: n })}
              style={[styles.limitBtn, rc.maxDailyCoinSpend === n && styles.limitBtnActive]}
            >
              <Text style={[styles.limitText, rc.maxDailyCoinSpend === n && styles.limitTextActive]}>{n}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  coinCard: { backgroundColor: '#FFFBEB', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16 },
  coinEmoji: { fontSize: 36 },
  coinVal: { fontSize: 32, fontWeight: '800', color: '#374151', marginTop: 4 },
  coinLabel: { fontSize: 12, color: '#9CA3AF' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151' },
  sub: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  limitLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 20, marginBottom: 10 },
  limits: { flexDirection: 'row' },
  limitBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, marginHorizontal: 4, borderWidth: 2, borderColor: '#E5E7EB' },
  limitBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  limitText: { fontWeight: '700', color: '#6B7280' },
  limitTextActive: { color: COLORS.primary },
});
