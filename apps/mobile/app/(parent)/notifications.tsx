import { useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, Switch, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import { useParentNotificationStore } from '../../stores/parentNotificationStore';
import { COLORS } from '@logora/shared/constants';

export default function NotificationsScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild } = useChildStore();
  const { loadForChild, getSettings, updateNotificationPrefs } = useParentControlStore();
  const { loadForParent, notifications, markRead, markAllRead } = useParentNotificationStore();

  useEffect(() => {
    if (activeChild) loadForChild(activeChild.id);
    if (profile) loadForParent(profile.id);
  }, [activeChild?.id, profile?.id]);

  if (!activeChild) return null;
  const prefs = getSettings(activeChild.id).notifications;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>Bildirimler</Text>
        <Pressable onPress={() => profile && markAllRead(profile.id)}>
          <Text style={styles.markAll}>Tümünü oku</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bildirim Tercihleri</Text>
          {[
            { key: 'sessionCompleted', label: 'Seans tamamlandı' },
            { key: 'streakMilestones', label: 'Seri kilometre taşları' },
            { key: 'therapistUpdates', label: 'Terapist güncellemeleri' },
            { key: 'rewardUnlocks', label: 'Ödül açılımları' },
            { key: 'weeklySummaries', label: 'Haftalık özetler' },
          ].map(({ key, label }) => (
            <View key={key} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Switch
                value={(prefs as any)[key]}
                onValueChange={(v) => updateNotificationPrefs(activeChild.id, { [key]: v })}
                trackColor={{ false: '#E5E7EB', true: COLORS.primaryLight }}
                thumbColor={(prefs as any)[key] ? COLORS.primary : '#fff'}
              />
            </View>
          ))}
        </View>

        <Text style={styles.section}>Son Bildirimler</Text>
        {notifications.length === 0 ? (
          <Text style={styles.empty}>Henüz bildirim yok</Text>
        ) : (
          notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => profile && markRead(profile.id, n.id)}
              style={[styles.notif, !n.read && styles.notifUnread]}
            >
              <Text style={styles.notifTitle}>{n.title}</Text>
              <Text style={styles.notifBody}>{n.body}</Text>
              <Text style={styles.notifDate}>{new Date(n.createdAt).toLocaleString('tr-TR')}</Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  markAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#F3F4F6' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#374151', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  label: { fontSize: 14, color: '#374151' },
  section: { fontSize: 15, fontWeight: '700', color: '#374151', marginBottom: 10 },
  empty: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', padding: 24 },
  notif: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  notifUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  notifTitle: { fontSize: 14, fontWeight: '700', color: '#374151' },
  notifBody: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  notifDate: { fontSize: 10, color: '#9CA3AF', marginTop: 6 },
});
