import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import { SCREEN_TIME_OPTIONS, type DashboardScreenTime } from './parentDashboardUtils';

interface ParentScreenTimeControlProps {
  enabled: boolean;
  limitMinutes: DashboardScreenTime;
  usedMinutes: number;
  onToggle: (enabled: boolean) => void;
  onChangeLimit: (minutes: DashboardScreenTime) => void;
}

export function ParentScreenTimeControl({
  enabled,
  limitMinutes,
  usedMinutes,
  onToggle,
  onChangeLimit,
}: ParentScreenTimeControlProps) {
  const progress = limitMinutes > 0 ? Math.min(100, (usedMinutes / limitMinutes) * 100) : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Ekran süresi kontrolü</Text>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: '#E7E5E4', true: '#FDBA74' }}
          thumbColor={enabled ? '#EA580C' : '#fff'}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.limitRow}>
          <Text style={styles.limitLabel}>Günlük limit</Text>
          <Text style={styles.limitValue}>{limitMinutes} dk</Text>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.usedText}>Bugün kullanılan: {Math.round(usedMinutes)} dk</Text>

        <View style={styles.sliderRow}>
          {SCREEN_TIME_OPTIONS.map((minutes) => (
            <Pressable
              key={minutes}
              onPress={() => onChangeLimit(minutes)}
              style={[styles.step, limitMinutes === minutes && styles.stepActive]}
            >
              <Text style={[styles.stepText, limitMinutes === minutes && styles.stepTextActive]}>{minutes}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderHint}>15 dk</Text>
          <Text style={styles.sliderHint}>60 dk</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '800', color: '#44403C' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F5F5F4',
  },
  limitRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  limitLabel: { fontSize: 13, fontWeight: '700', color: '#78716C' },
  limitValue: { fontSize: 20, fontWeight: '900', color: '#EA580C' },
  track: { height: 10, backgroundColor: '#F5F5F4', borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#FB923C', borderRadius: 5 },
  usedText: { fontSize: 11, fontWeight: '600', color: '#A8A29E', marginTop: 6, marginBottom: 14 },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  step: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FAFAF9',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E7E5E4',
  },
  stepActive: { backgroundColor: '#FFF7ED', borderColor: '#EA580C' },
  stepText: { fontSize: 14, fontWeight: '800', color: '#78716C' },
  stepTextActive: { color: '#C2410C' },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  sliderHint: { fontSize: 10, color: '#A8A29E', fontWeight: '600' },
});
