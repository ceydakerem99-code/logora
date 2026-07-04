import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import { useRewardStore } from '../../../stores/rewardStore';

interface ParentRewardSummaryProps {
  childCoins: number;
  childLevel: number;
}

export function ParentRewardSummary({ childCoins, childLevel }: ParentRewardSummaryProps) {
  const summary = useRewardStore((s) => s.getParentSummary());

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.emoji}>🪙</Text>
          <Text style={styles.value}>{childCoins}</Text>
          <Text style={styles.label}>Mevcut jeton</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.emoji}>📈</Text>
          <Text style={styles.value}>{summary.coinsEarned}</Text>
          <Text style={styles.label}>Toplam kazanılan</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.emoji}>🛒</Text>
          <Text style={styles.value}>{summary.coinsSpent}</Text>
          <Text style={styles.label}>Harcanan</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.emoji}>🔥</Text>
          <Text style={styles.value}>{summary.streak}</Text>
          <Text style={styles.label}>Gün serisi</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.emoji}>🏅</Text>
          <Text style={styles.value}>{summary.badges}</Text>
          <Text style={styles.label}>Rozet</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.emoji}>📊</Text>
          <Text style={styles.value}>%{summary.engagementRate}</Text>
          <Text style={styles.label}>Katılım</Text>
        </View>
      </View>

      <View style={styles.levelRow}>
        <Ionicons name="trophy" size={18} color={COLORS.primary} />
        <Text style={styles.levelText}>Seviye {childLevel} · Tutarlılık ve katılım takibi</Text>
      </View>

      <Text style={styles.hint}>
        Terapist görünümü: günlük seri, ödül katılımı ve jeton ekonomisi izlenebilir.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  row: { flexDirection: 'row', marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: '#FFFBEB', borderRadius: 12, padding: 10, marginHorizontal: 4 },
  emoji: { fontSize: 20, marginBottom: 2 },
  value: { fontSize: 18, fontWeight: '800', color: '#374151' },
  label: { fontSize: 9, color: '#9CA3AF', textAlign: 'center', marginTop: 2 },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  levelText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  hint: { fontSize: 10, color: '#9CA3AF', marginTop: 8, fontStyle: 'italic' },
});
