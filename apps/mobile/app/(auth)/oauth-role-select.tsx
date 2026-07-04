import { useState } from 'react';
import { View, Text, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { getOnboardingRoute } from '../../lib/navigation';
import type { UserRole } from '@logora/shared/types/database';

const ROLES: { id: UserRole; label: string; icon: keyof typeof Ionicons.glyphMap; desc: string }[] = [
  { id: 'parent', label: 'Ebeveyn', icon: 'people', desc: 'Çocuğum için terapi' },
  { id: 'adult', label: 'Yetişkin', icon: 'person', desc: 'Kendi terapim' },
  { id: 'therapist', label: 'Terapist', icon: 'medkit', desc: 'Danışan yönetimi' },
];

export default function OAuthRoleSelectScreen() {
  const router = useRouter();
  const { setRole } = useAuthStore();
  const [loading, setLoading] = useState<UserRole | null>(null);

  const handleSelect = async (role: UserRole) => {
    setLoading(role);
    try {
      await setRole(role);
      router.replace(getOnboardingRoute(role));
    } finally {
      setLoading(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Hesap Türünüz</Text>
        <Text style={styles.subtitle}>Logora'yı nasıl kullanacaksınız?</Text>
        {ROLES.map((r) => (
          <Pressable key={r.id} onPress={() => handleSelect(r.id)} style={styles.card} disabled={!!loading}>
            <Ionicons name={r.icon} size={28} color="#7C3AED" />
            <View style={styles.cardText}>
              <Text style={styles.cardLabel}>{r.label}</Text>
              <Text style={styles.cardDesc}>{r.desc}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 24, paddingTop: 48 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 12 },
  cardText: { flex: 1 },
  cardLabel: { fontSize: 17, fontWeight: '600', color: '#111' },
  cardDesc: { fontSize: 13, color: '#6B7280', marginTop: 2 },
});
