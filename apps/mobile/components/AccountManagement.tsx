import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, TextInput, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../stores/authStore';
import { fetchLoginHistory, fetchActiveSessions } from '../lib/authHelpers';
import { COLORS } from '@logora/shared/constants';

function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Şifre en az 8 karakter olmalı.';
  if (!/[A-Z]/.test(password)) return 'En az bir büyük harf içermeli.';
  if (!/[a-z]/.test(password)) return 'En az bir küçük harf içermeli.';
  if (!/[0-9]/.test(password)) return 'En az bir rakam içermeli.';
  return null;
}

export function AccountManagement() {
  const router = useRouter();
  const { profile, updateProfile, changePasswordWithCurrent, deleteAccount, signOut } = useAuthStore();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile?.full_name]);

  useEffect(() => {
    if (profile?.id) {
      fetchLoginHistory(profile.id).then(setLoginHistory);
      fetchActiveSessions(profile.id).then(setSessions);
    }
  }, [profile?.id]);

  const handleSaveProfile = async () => {
    try {
      await updateProfile({ full_name: fullName.trim() });
      Alert.alert('Kaydedildi', 'Profiliniz güncellendi.');
    } catch {
      Alert.alert('Hata', 'Profil güncellenemedi.');
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword.trim()) {
      Alert.alert('Hata', 'Mevcut şifrenizi girin.');
      return;
    }
    const validationError = validatePassword(newPassword);
    if (validationError) {
      Alert.alert('Hata', validationError);
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Hata', 'Yeni şifreler eşleşmiyor.');
      return;
    }
    if (currentPassword === newPassword) {
      Alert.alert('Hata', 'Yeni şifre mevcut şifreden farklı olmalı.');
      return;
    }
    try {
      await changePasswordWithCurrent(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Başarılı', 'Şifreniz güncellendi.');
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'Şifre güncellenemedi.');
    }
  };

  const handleDelete = () => {
    Alert.alert('Hesabı Sil', 'Bu işlem geri alınamaz. Devam etmek istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await deleteAccount();
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <ScrollView className="flex-1 px-4 pt-4">
      <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <Text className="font-semibold text-gray-900 mb-3">Profil</Text>
        <Text className="text-xs text-gray-500 mb-1">Ad Soyad</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          className="border border-gray-200 rounded-xl px-4 py-3 mb-3"
        />
        <Text className="text-xs text-gray-500 mb-1">E-posta</Text>
        <Text className="text-gray-700 mb-3 px-1">{profile?.email}</Text>
        <Pressable onPress={handleSaveProfile} className="bg-primary rounded-xl py-3 items-center">
          <Text className="text-white font-semibold">Kaydet</Text>
        </Pressable>
      </View>

      <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <Text className="font-semibold text-gray-900 mb-3">Şifre Değiştir</Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          placeholder="Mevcut şifre"
          className="border border-gray-200 rounded-xl px-4 py-3 mb-3"
        />
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          placeholder="Yeni şifre"
          className="border border-gray-200 rounded-xl px-4 py-3 mb-3"
        />
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          placeholder="Yeni şifre (tekrar)"
          className="border border-gray-200 rounded-xl px-4 py-3 mb-3"
        />
        <Text className="text-xs text-gray-400 mb-3">En az 8 karakter, büyük/küçük harf ve rakam</Text>
        <Pressable onPress={handleChangePassword} className="bg-gray-900 rounded-xl py-3 items-center">
          <Text className="text-white font-semibold">Şifreyi Güncelle</Text>
        </Pressable>
      </View>

      <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <Text className="font-semibold text-gray-900 mb-3">Aktif Oturumlar</Text>
        {sessions.length === 0 ? (
          <Text className="text-gray-400 text-sm">Oturum kaydı yok</Text>
        ) : (
          sessions.map((s) => (
            <View key={s.id} className="flex-row items-center py-2 border-b border-gray-50">
              <Ionicons name="phone-portrait-outline" size={18} color={COLORS.textSecondary} />
              <View className="ml-3 flex-1">
                <Text className="text-gray-800 text-sm font-medium">{s.device_label ?? 'Cihaz'}</Text>
                <Text className="text-gray-400 text-xs">{s.platform} · {new Date(s.last_active_at).toLocaleDateString('tr-TR')}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <Text className="font-semibold text-gray-900 mb-3">Giriş Geçmişi</Text>
        {loginHistory.slice(0, 5).map((entry) => (
          <View key={entry.id} className="py-2 border-b border-gray-50">
            <Text className="text-gray-700 text-sm">{entry.login_method ?? 'email'}</Text>
            <Text className="text-gray-400 text-xs">{new Date(entry.created_at).toLocaleString('tr-TR')}</Text>
          </View>
        ))}
      </View>

      <Pressable onPress={handleDelete} className="bg-red-50 rounded-2xl py-4 items-center mb-3 border border-red-100">
        <Text className="text-red-600 font-semibold">Hesabı Sil</Text>
      </Pressable>

      <Pressable onPress={signOut} className="py-4 items-center mb-8">
        <Text className="text-gray-500 font-semibold">Çıkış Yap</Text>
      </Pressable>
    </ScrollView>
  );
}
