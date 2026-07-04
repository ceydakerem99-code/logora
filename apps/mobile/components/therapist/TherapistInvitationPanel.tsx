import { useEffect, useState, type ComponentType } from 'react';
import { View, Text, Pressable, Modal, Share, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@logora/shared/constants';
import { copyToClipboardWithAlert } from '../../lib/clipboard';
import { SafeNativeBoundary } from '../ui/SafeNativeBoundary';
import {
  ensureTherapistInviteCode,
  regenerateTherapistInviteCode,
  inviteCodeStatus,
  inviteQrPayload,
  type TherapistInviteRecord,
} from '../../lib/therapist/invitations';

interface TherapistInvitationPanelProps {
  visible: boolean;
  therapistId: string;
  onClose: () => void;
}

function InviteQrCode({ value }: { value: string }) {
  let QRCode: ComponentType<{ value: string; size: number; color: string; backgroundColor: string }> | null = null;
  try {
    QRCode = require('react-native-qrcode-svg').default;
  } catch {
    QRCode = null;
  }

  if (!QRCode) {
    return (
      <View className="items-center py-4">
        <Ionicons name="qr-code-outline" size={100} color={COLORS.primary} />
        <Text className="text-gray-500 text-xs mt-2 text-center">{value}</Text>
      </View>
    );
  }

  return (
    <SafeNativeBoundary
      fallback={
        <View className="items-center py-4">
          <Ionicons name="qr-code-outline" size={100} color={COLORS.primary} />
          <Text className="text-gray-500 text-xs mt-2 text-center">{value}</Text>
        </View>
      }
    >
      <QRCode value={value} size={140} color={COLORS.primary} backgroundColor="transparent" />
    </SafeNativeBoundary>
  );
}

export function TherapistInvitationPanel({ visible, therapistId, onClose }: TherapistInvitationPanelProps) {
  const [record, setRecord] = useState<TherapistInviteRecord | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await ensureTherapistInviteCode(therapistId);
      setRecord(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible && therapistId) load();
  }, [visible, therapistId]);

  const handleCopy = async () => {
    if (!record) return;
    await copyToClipboardWithAlert(record.code);
  };

  const handleShare = async () => {
    if (!record) return;
    await Share.share({
      message: `Logora terapist davet kodum: ${record.code}\nUygulamada "Terapiste Katıl" bölümünden bu kodu girin.`,
    });
  };

  const handleRegenerate = () => {
    Alert.alert('Kodu Yenile', 'Eski kod geçersiz olur. Devam edilsin mi?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Yenile',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            setRecord(await regenerateTherapistInviteCode(therapistId));
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const status = record ? inviteCodeStatus(record.expiresAt) : 'active';

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-3xl px-6 pt-6 pb-10">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-gray-900 font-bold text-lg">Danışan Davet Kodu</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.primary} className="py-8" />
          ) : record ? (
            <>
              <View className="bg-primary/5 border border-primary/20 rounded-2xl p-5 items-center mb-4">
                <Text className="text-primary font-extrabold text-3xl tracking-widest">{record.code}</Text>
                <Text className={`text-xs font-semibold mt-2 ${status === 'active' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {status === 'active' ? 'Aktif davet kodu' : 'Süresi dolmuş'}
                </Text>
              </View>

              <View className="bg-gray-50 rounded-2xl p-4 mb-4 items-center">
                <InviteQrCode value={inviteQrPayload(record.code)} />
                <Text className="text-gray-400 text-xs mt-3 text-center">Ebeveyn uygulamasında QR ile taratın</Text>
              </View>

              <View className="flex-row gap-2 mb-3">
                <Pressable onPress={handleCopy} className="flex-1 bg-gray-100 rounded-xl py-3 items-center flex-row justify-center">
                  <Ionicons name="copy-outline" size={18} color={COLORS.textSecondary} />
                  <Text className="text-gray-700 font-semibold ml-2">Kopyala</Text>
                </Pressable>
                <Pressable onPress={handleShare} className="flex-1 bg-gray-100 rounded-xl py-3 items-center flex-row justify-center">
                  <Ionicons name="share-outline" size={18} color={COLORS.textSecondary} />
                  <Text className="text-gray-700 font-semibold ml-2">Paylaş</Text>
                </Pressable>
              </View>

              <Pressable onPress={handleRegenerate} className="bg-amber-50 border border-amber-200 rounded-xl py-3 items-center">
                <Text className="text-amber-700 font-bold">Kodu Yenile</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
