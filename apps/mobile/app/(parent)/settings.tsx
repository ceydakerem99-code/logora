import { View, Text, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../stores/authStore';
import { signOutAndNavigate } from '../../lib/authSession';
import { PARENT } from '../../components/parent/parentTheme';

function SettingsRow({
  icon,
  label,
  value,
  iconBg,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  iconBg?: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg ?? '#F1F5F9' }]}>
        <Ionicons name={icon} size={18} color={iconBg ? '#fff' : PARENT.inkSoft} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={PARENT.inkMuted} />
    </Pressable>
  );
}

export default function ParentSettings() {
  const router = useRouter();
  const { profile } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert('Çıkış Yap', 'Çıkış yapmak istediğinize emin misiniz?', [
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

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#FAFBFF', '#FFF7ED', '#FAFBFF']} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Ayarlar</Text>
          <Text style={styles.headerSub}>Hesap ve çocuk kontrolleri</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile?.full_name?.charAt(0) ?? 'E'}</Text>
            </View>
            <View style={styles.profileMeta}>
              <Text style={styles.profileName}>{profile?.full_name ?? 'Ebeveyn'}</Text>
              <Text style={styles.profileEmail}>{profile?.email ?? ''}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Ebeveyn Hesabı</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Hesap</Text>
          <View style={styles.card}>
            <SettingsRow icon="notifications-outline" label="Bildirimler" onPress={() => router.push('/(parent)/notifications')} />
            <SettingsRow icon="person-outline" label="Hesap & Güvenlik" onPress={() => router.push('/(parent)/account')} />
            <SettingsRow icon="card-outline" label="Abonelik" onPress={() => router.push('/(parent)/subscription')} />
          </View>

          <Text style={styles.sectionTitle}>Çocuk Kontrolleri</Text>
          <View style={styles.card}>
            <SettingsRow icon="time-outline" label="Ekran Süresi" iconBg={PARENT.accent} onPress={() => router.push('/(parent)/screen-time')} />
            <SettingsRow icon="shield-checkmark-outline" label="İçerik Kontrolü" iconBg={PARENT.primary} onPress={() => router.push('/(parent)/content-control')} />
            <SettingsRow icon="gift-outline" label="Ödül Ayarları" iconBg="#F59E0B" onPress={() => router.push('/(parent)/rewards-control')} />
            <SettingsRow icon="mic-outline" label="Ses Kayıt Geçmişi" iconBg="#0891B2" onPress={() => router.push('/(parent)/voice-history')} />
            <SettingsRow icon="medical-outline" label="Terapist Bağlantısı" iconBg="#059669" onPress={() => router.push('/(parent)/therapist-connect')} />
          </View>

          <Text style={styles.sectionTitle}>Destek</Text>
          <View style={styles.card}>
            <SettingsRow
              icon="help-circle-outline"
              label="Yardım & Destek"
              onPress={() => Alert.alert('Yardım', 'destek@logora.app adresinden bize ulaşabilirsiniz.')}
            />
            <SettingsRow icon="people-outline" label="Topluluk" onPress={() => router.push('/(parent)/community')} />
          </View>

          <Pressable onPress={handleSignOut} style={styles.signOut}>
            <Ionicons name="log-out-outline" size={20} color={PARENT.danger} />
            <Text style={styles.signOutText}>Çıkış Yap</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFBFF' },
  safe: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: PARENT.ink },
  headerSub: { fontSize: 13, color: PARENT.inkSoft, marginTop: 4 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PARENT.white,
    borderRadius: 22,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: PARENT.border,
    shadowColor: PARENT.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: PARENT.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 2,
    borderColor: '#FDBA74',
  },
  avatarText: { fontSize: 24, fontWeight: '900', color: PARENT.accent },
  profileMeta: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '900', color: PARENT.ink },
  profileEmail: { fontSize: 13, color: PARENT.inkSoft, marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 8,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: PARENT.primary },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: PARENT.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: PARENT.white,
    borderRadius: 20,
    paddingHorizontal: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: PARENT.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: PARENT.ink },
  rowValue: { fontSize: 13, color: PARENT.inkMuted, marginRight: 6 },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 4,
  },
  signOutText: { fontSize: 15, fontWeight: '800', color: PARENT.danger },
});
