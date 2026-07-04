import { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, TextInput, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useChildStore } from '../../stores/childStore';
import { useParentTherapistStore } from '../../stores/parentTherapistStore';
import { TherapistNotesFeed } from '../../components/parent/TherapistNotesFeed';
import { joinTherapistByCode } from '../../lib/therapist/invitations';
import { COLORS } from '@logora/shared/constants';

export default function TherapistConnectScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { activeChild } = useChildStore();
  const { loadInviteCode, fetchLinksForParent, fetchNotesForChild, requestConnection, parentInviteCode, notes, getActiveLink, pendingLinks, approveLink, rejectLink } = useParentTherapistStore();
  const [email, setEmail] = useState('');
  const [therapistCode, setTherapistCode] = useState('');

  useEffect(() => {
    if (profile && activeChild) {
      loadInviteCode(profile.id);
      fetchLinksForParent(profile.id);
      fetchNotesForChild(activeChild.id, profile.id);
    }
  }, [profile?.id, activeChild?.id]);

  if (!activeChild || !profile) return null;
  const link = getActiveLink(activeChild.id);

  const handleApprove = async (linkId: string) => {
    await approveLink(linkId, profile.id);
    Alert.alert('Onaylandı', 'Terapist bağlantısı aktif.');
  };

  const handleReject = async (linkId: string) => {
    await rejectLink(linkId, profile.id);
  };

  const childPending = pendingLinks.filter((l) => l.link.child_id === activeChild.id);

  const handleRequest = async () => {
    try {
      await requestConnection(profile.id, activeChild.id, email.trim());
      Alert.alert('Başarılı', 'Terapist bağlantı isteği gönderildi.');
      setEmail('');
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'Bağlantı kurulamadı');
    }
  };

  const handleJoinByCode = async () => {
    try {
      await joinTherapistByCode(profile.id, activeChild.id, therapistCode.trim());
      Alert.alert('Başarılı', 'Terapist bağlantı isteği gönderildi.');
      setTherapistCode('');
      fetchLinksForParent(profile.id);
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'Kod ile bağlanılamadı');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>Terapist Bağlantısı</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bağlantı Durumu</Text>
          {link ? (
            <View style={styles.connected}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.therapistName}>{link.therapistName}</Text>
                <Text style={styles.status}>Aktif terapist bağlantısı</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.noLink}>Henüz bağlı terapist yok</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Davet Kodunuz</Text>
          <Text style={styles.code}>{parentInviteCode ?? '...'}</Text>
          <Text style={styles.hint}>Terapistiniz bu kodu kullanarak bağlanabilir</Text>
        </View>

        {childPending.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Onay Bekleyen İstekler</Text>
            {childPending.map((item) => (
              <View key={item.link.id} style={{ marginBottom: 12 }}>
                <Text style={styles.therapistName}>{item.therapistName}</Text>
                <Text style={styles.hint}>{item.therapistEmail}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <Pressable onPress={() => handleApprove(item.link.id)} style={[styles.btn, { flex: 1 }]}>
                    <Text style={styles.btnText}>Onayla</Text>
                  </Pressable>
                  <Pressable onPress={() => handleReject(item.link.id)} style={[styles.btn, { flex: 1, backgroundColor: '#E5E7EB' }]}>
                    <Text style={[styles.btnText, { color: '#374151' }]}>Reddet</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Terapiste Katıl (Davet Kodu)</Text>
          <Text style={styles.hint}>Terapistinizin THR-XXXX kodunu girin</Text>
          <TextInput
            value={therapistCode}
            onChangeText={setTherapistCode}
            placeholder="THR-AB123"
            autoCapitalize="characters"
            style={styles.input}
          />
          <Pressable onPress={handleJoinByCode} style={styles.btn}>
            <Text style={styles.btnText}>Kod ile Bağlan</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Terapist E-postası ile Bağlan</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="terapist@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <Pressable onPress={handleRequest} style={styles.btn}>
            <Text style={styles.btnText}>Bağlantı İsteği Gönder</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Terapist Notları</Text>
        <TherapistNotesFeed notes={notes} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#374151', marginBottom: 12 },
  connected: { flexDirection: 'row', alignItems: 'center' },
  therapistName: { fontSize: 16, fontWeight: '700', color: '#374151' },
  status: { fontSize: 12, color: COLORS.success },
  noLink: { fontSize: 14, color: '#9CA3AF' },
  code: { fontSize: 28, fontWeight: '800', color: COLORS.primary, letterSpacing: 2, textAlign: 'center' },
  hint: { fontSize: 12, color: '#9CA3AF', textAlign: 'center', marginTop: 8 },
  input: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 14, fontSize: 15, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 12 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  qrPlaceholder: { alignItems: 'center', padding: 24, backgroundColor: '#F9FAFB', borderRadius: 12 },
  qrHint: { fontSize: 12, color: '#9CA3AF', marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 12 },
});
