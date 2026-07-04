import { Alert, Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../stores/authStore';
import { replaceRootRoute } from '../lib/authNavigation';
import { getHomeRoute } from '../lib/navigation';
import { signOutAndNavigate } from '../lib/authSession';
import { COLORS } from '@logora/shared/constants';

export function useChildModeActions() {
  const router = useRouter();
  const { profile, isOnboarded } = useAuthStore();

  const exitChildMode = () => {
    if (!profile) {
      replaceRootRoute(router, '/');
      return;
    }

    if (profile.role === 'parent') {
      replaceRootRoute(router, '/(parent)/children');
      return;
    }

    replaceRootRoute(router, getHomeRoute(profile.role, isOnboarded));
  };

  const handleSignOut = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOutAndNavigate(router);
        },
      },
    ]);
  };

  const exitLabel =
    profile?.role === 'parent'
      ? 'Ebeveyn Paneline Dön'
      : profile?.role === 'therapist'
        ? 'Terapist Paneline Dön'
        : 'Ana Panele Dön';

  return { exitChildMode, handleSignOut, exitLabel, profile };
}

export function ChildModeExitButton({ compact = false }: { compact?: boolean }) {
  const { exitChildMode, exitLabel } = useChildModeActions();

  if (compact) {
    return (
      <Pressable
        onPress={exitChildMode}
        className="flex-row items-center bg-white/90 rounded-full px-3 py-2 shadow-sm active:opacity-80"
      >
        <Ionicons name="arrow-back" size={16} color={COLORS.primary} />
        <Text className="text-xs font-bold ml-1" style={{ color: COLORS.primary }}>
          Çık
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={exitChildMode}
      className="flex-row items-center justify-center rounded-2xl py-4 active:opacity-90"
      style={{ backgroundColor: COLORS.primary }}
    >
      <Ionicons name="people" size={20} color="#fff" />
      <Text className="text-white font-bold text-base ml-2">{exitLabel}</Text>
    </Pressable>
  );
}

export function ChildModeParentExitBanner() {
  const { profile } = useAuthStore();
  const { exitChildMode, exitLabel } = useChildModeActions();

  if (profile?.role !== 'parent') return null;

  return (
    <Pressable onPress={exitChildMode} style={parentExitStyles.banner}>
      <View style={parentExitStyles.iconWrap}>
        <Ionicons name="people" size={22} color="#7C3AED" />
      </View>
      <View style={parentExitStyles.textCol}>
        <Text style={parentExitStyles.title}>{exitLabel}</Text>
        <Text style={parentExitStyles.sub}>Ebeveyn sekmelerine geri dön</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#A78BFA" />
    </Pressable>
  );
}

export function ChildModeParentExitChip() {
  const { profile } = useAuthStore();
  const { exitChildMode } = useChildModeActions();

  if (profile?.role !== 'parent') return null;

  return (
    <Pressable onPress={exitChildMode} style={parentExitStyles.chip}>
      <Ionicons name="people-outline" size={16} color="#7C3AED" />
      <Text style={parentExitStyles.chipText}>Ebeveyn</Text>
    </Pressable>
  );
}

const parentExitStyles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#DDD6FE',
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1 },
  title: { fontSize: 15, fontWeight: '900', color: '#5B21B6' },
  sub: { fontSize: 11, fontWeight: '600', color: '#7C6CF0', marginTop: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: '#DDD6FE',
  },
  chipText: { fontSize: 11, fontWeight: '800', color: '#7C3AED' },
});

export function ChildModeSettingsRows() {
  const { exitChildMode, handleSignOut, exitLabel } = useChildModeActions();

  return (
    <View>
      <Pressable
        onPress={exitChildMode}
        className="flex-row items-center px-5 py-4 active:bg-gray-50 border-b border-gray-50"
      >
        <View
          className="w-9 h-9 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: COLORS.primary + '15' }}
        >
          <Ionicons name="home-outline" size={20} color={COLORS.primary} />
        </View>
        <Text className="flex-1 font-medium text-gray-700">{exitLabel}</Text>
        <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
      </Pressable>

      <Pressable
        onPress={handleSignOut}
        className="flex-row items-center px-5 py-4 active:bg-gray-50"
      >
        <View className="w-9 h-9 rounded-xl items-center justify-center mr-3 bg-red-50">
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        </View>
        <Text className="flex-1 font-medium text-red-500">Çıkış Yap</Text>
        <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
      </Pressable>
    </View>
  );
}
