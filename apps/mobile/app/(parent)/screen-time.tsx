import { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, Switch, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import { useScreenTimeStore } from '../../stores/screenTimeStore';
import { SCREEN_TIME_OPTIONS } from '@logora/shared/constants';
import { COLORS } from '@logora/shared/constants';
import type { ScreenTimeOption } from '../../lib/parent/types';

export default function ScreenTimeScreen() {
  const router = useRouter();
  const { activeChild, updateChild } = useChildStore();
  const { loadForChild, getSettings, setScreenTimeLimit } = useParentControlStore();
  const { loadUsage, resetTodayUsage } = useScreenTimeStore();
  const [used, setUsed] = useState(0);
  const [customLimit, setCustomLimit] = useState('');

  useEffect(() => {
    if (activeChild) {
      loadForChild(activeChild.id);
      loadUsage(activeChild.id).then(setUsed);
    }
  }, [activeChild?.id]);

  if (!activeChild) return null;
  const settings = getSettings(activeChild.id);
  const limit = activeChild.screen_time_limit ?? settings.screenTimeLimitMinutes;
  const progress = Math.min(100, (used / limit) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>Ekran Süresi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ padding: 20 }}>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>Günlük limit aktif</Text>
            <Switch
              value={settings.screenTimeEnabled}
              onValueChange={(v) => setScreenTimeLimit(activeChild.id, limit as ScreenTimeOption, v)}
              trackColor={{ false: '#E5E7EB', true: COLORS.primaryLight }}
              thumbColor={settings.screenTimeEnabled ? COLORS.primary : '#fff'}
            />
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.usage}>Bugün: {Math.round(used)} / {limit} dk kullanıldı</Text>
          {used > 0 && (
            <Pressable
              onPress={async () => {
                await resetTodayUsage(activeChild.id);
                setUsed(0);
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetText}>Bugünkü süreyi sıfırla</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.section}>Günlük limit seç</Text>
        <View style={styles.options}>
          {([15, 30, 45, 60] as ScreenTimeOption[]).map((min) => (
            <Pressable
              key={min}
              onPress={() => setScreenTimeLimit(activeChild.id, min)}
              style={[styles.option, limit === min && styles.optionActive]}
            >
              <Text style={[styles.optionText, limit === min && styles.optionTextActive]}>{min} dk</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.section}>Diğer seçenekler</Text>
        <View style={styles.options}>
          {([90, 120] as ScreenTimeOption[]).map((min) => (
            <Pressable
              key={min}
              onPress={() => setScreenTimeLimit(activeChild.id, min)}
              style={[styles.option, limit === min && styles.optionActive]}
            >
              <Text style={[styles.optionText, limit === min && styles.optionTextActive]}>{min} dk</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.info}>
          <Ionicons name="information-circle" size={18} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Süre dolduğunda maskot veda eder, ilerleme otomatik kaydedilir ve yumuşak çıkış gösterilir.
          </Text>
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
  scroll: { flex: 1 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F3F4F6' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#374151' },
  progressBg: { height: 10, backgroundColor: '#F3F4F6', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#3B82F6', borderRadius: 5 },
  usage: { fontSize: 12, color: '#6B7280', marginTop: 8 },
  resetBtn: { marginTop: 12, alignSelf: 'flex-start' },
  resetText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  section: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10 },
  options: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  option: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, backgroundColor: '#fff', borderWidth: 2, borderColor: '#E5E7EB', marginRight: 8, marginBottom: 8 },
  optionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  optionText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  optionTextActive: { color: COLORS.primary },
  info: { flexDirection: 'row', backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: 12, color: '#374151', marginLeft: 10, lineHeight: 18 },
});
