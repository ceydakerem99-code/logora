import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../stores/authStore';
import { useChildStore } from '../../../stores/childStore';
import { getInitials } from './parentDashboardUtils';

interface ParentDashboardHeaderProps {
  unreadCount: number;
}

export function ParentDashboardHeader({ unreadCount }: ParentDashboardHeaderProps) {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild } = useChildStore();

  const parentName = profile?.full_name ?? 'Ebeveyn';
  const parentInitials = getInitials(parentName);

  return (
    <View style={styles.wrap}>
      <View style={styles.parentAvatar}>
        <Text style={styles.parentInitials}>{parentInitials}</Text>
      </View>

      <Pressable style={styles.childSwitch} onPress={() => router.push('/(parent)/child-profiles')}>
        <Text style={styles.switchLabel}>Çocuk</Text>
        <View style={styles.switchRow}>
          <Text style={styles.childName} numberOfLines={1}>
            {activeChild?.full_name ?? 'Çocuk seç'}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#92400E" />
        </View>
      </Pressable>

      <Pressable onPress={() => router.push('/(parent)/notifications')} style={styles.notifBtn}>
        <Ionicons name="notifications-outline" size={24} color="#C2410C" />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
  },
  parentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FDBA74',
  },
  parentInitials: { fontSize: 16, fontWeight: '800', color: '#C2410C' },
  childSwitch: { flex: 1 },
  switchLabel: { fontSize: 10, fontWeight: '700', color: '#A8A29E', textTransform: 'uppercase', letterSpacing: 0.5 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  childName: { fontSize: 18, fontWeight: '800', color: '#292524', flexShrink: 1 },
  notifBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});
