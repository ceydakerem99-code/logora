import { useState } from 'react';
import { View, Text, Pressable, Modal, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import type { PatientWithProfile } from '../../stores/therapistStore';

type Tab = 'search' | 'invite' | 'pending';

interface AddPatientModalProps {
  visible: boolean;
  onClose: () => void;
  pendingPatients: PatientWithProfile[];
  onAddByEmail: (email: string) => Promise<void>;
  onConnectByParentCode: (code: string) => Promise<void>;
  onOpenTherapistInvite: () => void;
  onAccept: (linkId: string) => Promise<void>;
  onReject: (linkId: string) => Promise<void>;
}

export function AddPatientModal({
  visible,
  onClose,
  pendingPatients,
  onAddByEmail,
  onConnectByParentCode,
  onOpenTherapistInvite,
  onAccept,
  onReject,
}: AddPatientModalProps) {
  const [tab, setTab] = useState<Tab>('search');
  const [email, setEmail] = useState('');
  const [parentCode, setParentCode] = useState('');
  const [busy, setBusy] = useState(false);

  const tabs: { id: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { id: 'search', label: 'Ara / Davet', icon: 'search' },
    { id: 'invite', label: 'Kod Paylaş', icon: 'qr-code' },
    { id: 'pending', label: 'Bekleyen', icon: 'time' },
  ];

  const handleEmail = async () => {
    if (!email.trim()) return;
    setBusy(true);
    try {
      await onAddByEmail(email.trim());
      setEmail('');
      onClose();
    } catch {
      Alert.alert('Hata', 'Kullanıcı bulunamadı veya zaten ekli.');
    } finally {
      setBusy(false);
    }
  };

  const handleParentCode = async () => {
    if (!parentCode.trim()) return;
    setBusy(true);
    try {
      await onConnectByParentCode(parentCode.trim());
      setParentCode('');
      onClose();
    } catch (e: unknown) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Bağlantı kurulamadı.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-3xl px-6 pt-6 pb-10 max-h-[85%]">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-gray-900 font-bold text-lg">Danışan Ekle</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View className="flex-row mb-4 bg-gray-50 rounded-xl p-1">
            {tabs.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                className={`flex-1 flex-row items-center justify-center py-2.5 rounded-lg ${tab === t.id ? 'bg-white' : ''}`}
              >
                <Ionicons name={t.icon} size={14} color={tab === t.id ? COLORS.primary : COLORS.textTertiary} />
                <Text className={`text-[11px] font-semibold ml-1 ${tab === t.id ? 'text-primary' : 'text-gray-500'}`}>
                  {t.label}
                </Text>
                {t.id === 'pending' && pendingPatients.length > 0 ? (
                  <View className="ml-1 bg-amber-500 rounded-full w-4 h-4 items-center justify-center">
                    <Text className="text-white text-[9px] font-bold">{pendingPatients.length}</Text>
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>

          {tab === 'search' && (
            <>
              <Text className="text-gray-500 text-sm mb-3">Kayıtlı ebeveyn e-postası ile davet gönderin.</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="ebeveyn@mail.com"
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-4 text-gray-900"
              />
              <Pressable onPress={handleEmail} disabled={busy} className="bg-primary rounded-2xl py-4 items-center mb-6">
                <Text className="text-white font-bold">{busy ? 'Gönderiliyor...' : 'Davet Gönder'}</Text>
              </Pressable>

              <Text className="text-gray-500 text-sm mb-3">veya ebeveynin LOG-XXXX kodunu girin.</Text>
              <TextInput
                value={parentCode}
                onChangeText={setParentCode}
                placeholder="LOG-AB12"
                autoCapitalize="characters"
                className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-4 text-gray-900"
              />
              <Pressable onPress={handleParentCode} disabled={busy} className="bg-gray-800 rounded-2xl py-4 items-center">
                <Text className="text-white font-bold">Kod ile Bağlan</Text>
              </Pressable>
            </>
          )}

          {tab === 'invite' && (
            <>
              <Text className="text-gray-500 text-sm mb-4">
                Terapist davet kodunuzu oluşturun. Ebeveyn uygulamada &quot;Terapiste Katıl&quot; ile kodu girer veya QR tarar.
              </Text>
              <Pressable
                onPress={() => { onClose(); onOpenTherapistInvite(); }}
                className="bg-primary rounded-2xl py-4 flex-row items-center justify-center"
              >
                <Ionicons name="qr-code" size={20} color="#fff" />
                <Text className="text-white font-bold ml-2">Davet Kodu Oluştur</Text>
              </Pressable>
            </>
          )}

          {tab === 'pending' && (
            <>
              {pendingPatients.length === 0 ? (
                <Text className="text-gray-400 text-center py-8">Bekleyen davet yok</Text>
              ) : (
                pendingPatients.map((p) => (
                  <View key={p.link.id} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-gray-900 font-semibold">{p.profile.full_name}</Text>
                      <View className="bg-amber-200 rounded-full px-2 py-0.5">
                        <Text className="text-amber-800 text-[10px] font-bold">Bekliyor</Text>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-xs mt-1">{p.profile.email}</Text>
                    <View className="flex-row gap-2 mt-3">
                      <Pressable
                        onPress={() => onAccept(p.link.id)}
                        className="flex-1 bg-primary rounded-xl py-2.5 items-center"
                      >
                        <Text className="text-white font-bold text-sm">Onayla</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => onReject(p.link.id)}
                        className="flex-1 bg-gray-200 rounded-xl py-2.5 items-center"
                      >
                        <Text className="text-gray-700 font-bold text-sm">Reddet</Text>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
