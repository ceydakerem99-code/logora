import { useState } from 'react';
import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING, RADIUS } from '@logora/shared/design';

interface KidsProfileSettingsProps {
  onOpenNotifications?: () => void;
}

export function KidsProfileSettings({ onOpenNotifications }: KidsProfileSettingsProps) {
  const [sound, setSound] = useState(true);
  const [mic, setMic] = useState(true);
  const [reminders, setReminders] = useState(true);

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Ayarlar</Text>
      <Text style={styles.subtitle}>Macera için güvenli ayarlar</Text>

      <SettingRow icon="volume-high" color="#8B5CF6" label="Ses" value={sound} onChange={setSound} />
      <SettingRow icon="mic" color="#EC4899" label="Mikrofon" value={mic} onChange={setMic} />
      <SettingRow icon="notifications" color="#F59E0B" label="Hatırlatmalar" value={reminders} onChange={setReminders} />

      {onOpenNotifications && (
        <Pressable onPress={onOpenNotifications} style={styles.linkRow}>
          <Ionicons name="notifications-outline" size={20} color="#6366F1" />
          <Text style={styles.linkText}>Bildirim tercihleri</Text>
          <Ionicons name="chevron-forward" size={18} color="#C4B5FD" />
        </Pressable>
      )}
    </View>
  );
}

function SettingRow({
  icon,
  color,
  label,
  value,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: `${color}22` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: SPACING.xl,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#374151' },
  subtitle: { fontSize: 11, fontWeight: '600', color: '#9CA3AF', marginBottom: SPACING.md, marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  iconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.sm },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '700', color: '#374151' },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  linkText: { flex: 1, fontSize: 13, fontWeight: '700', color: '#6366F1' },
});
