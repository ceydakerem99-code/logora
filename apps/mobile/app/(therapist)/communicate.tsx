import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useTherapistStore } from '../../stores/therapistStore';
import { useTherapistAnalyticsStore } from '../../stores/therapistAnalyticsStore';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { computePatientRisk } from '../../lib/therapist/risk';
import { COLORS } from '@logora/shared/constants';

const MESSAGE_TYPES = [
  { id: 'recommendation' as const, label: 'Öneri', icon: 'bulb' },
  { id: 'weekly_focus' as const, label: 'Haftalık Odak', icon: 'calendar' },
  { id: 'motivation' as const, label: 'Motivasyon', icon: 'heart' },
];

const QUICK_TEMPLATES = [
  'Bu hafta /r/ sesine odaklanın. Günde 10 dakika pratik öneriyorum.',
  'Harika ilerleme! Ev ödevlerini düzenli tamamlamaya devam edin.',
  'Son seanslarda katılım düştü. Kısa günlük pratikler motivasyonu artırır.',
];

export default function CommunicateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ patientId?: string; childId?: string; patientName?: string }>();
  const { profile } = useAuthStore();
  const { sendMessage, fetchMessages, messages = [] } = useTherapistStore();
  const { patients, fetchAllPatients } = useTherapistAnalyticsStore();

  const [selectedId, setSelectedId] = useState(params.patientId ?? '');
  const [selectedChildId, setSelectedChildId] = useState(params.childId ?? '');
  const [selectedName, setSelectedName] = useState(params.patientName ?? '');
  const [messageType, setMessageType] = useState<'recommendation' | 'weekly_focus' | 'motivation'>('recommendation');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      fetchAllPatients(profile.id);
      fetchMessages(profile.id, selectedId || undefined);
    }
  }, [profile?.id, selectedId]);

  const selectedPatient = patients.find((p) => p.patientId === selectedId);
  const risk = selectedPatient ? computePatientRisk(selectedPatient) : null;
  const thread = messages.filter((m) => m.patient_id === selectedId);

  const handleSend = async () => {
    if (!profile?.id || !selectedId || !content.trim()) return;
    setSending(true);
    try {
      await sendMessage({
        therapistId: profile.id,
        patientId: selectedId,
        childId: selectedChildId || undefined,
        messageType,
        subject: subject.trim() || undefined,
        content: content.trim(),
      });
      await fetchMessages(profile.id, selectedId);
      setContent('');
      setSubject('');
      Alert.alert('Gönderildi', 'Mesaj ebeveyn paneline iletildi.');
    } catch {
      Alert.alert('Hata', 'Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Danışan İletişimi" subtitle="Özet → mesaj geçmişi" fallbackHref="/(therapist)/(tabs)/patients" />

      <ScrollView className="flex-1 px-6 pt-4">
        {!selectedId ? (
          <>
            <Text className="text-gray-700 font-semibold mb-2">Danışan seçin</Text>
            {patients.map((p) => (
              <Pressable
                key={p.linkId}
                onPress={() => {
                  setSelectedId(p.patientId);
                  setSelectedChildId(p.childId ?? '');
                  setSelectedName(p.childName);
                }}
                className="bg-white rounded-xl border border-gray-100 p-4 mb-2 flex-row items-center"
              >
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold">{p.childName}</Text>
                  <Text className="text-gray-400 text-xs">{p.disorderLabel} · Seviye {p.currentLevel}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} />
              </Pressable>
            ))}
          </>
        ) : (
          <>
            <Pressable onPress={() => setSelectedId('')} className="mb-3">
              <Text className="text-primary text-sm font-semibold">← Danışan değiştir</Text>
            </Pressable>

            <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
              <Text className="text-gray-900 font-bold text-lg">{selectedName}</Text>
              {selectedPatient ? (
                <>
                  <Text className="text-gray-500 text-sm mt-1">
                    {selectedPatient.disorderLabel} · Seviye {selectedPatient.currentLevel} · Katılım %{selectedPatient.engagementScore}
                  </Text>
                  <Text className="text-gray-500 text-xs mt-1">
                    Tamamlama %{selectedPatient.overallScore} · Bu hafta {selectedPatient.sessionsThisWeek} seans
                  </Text>
                  {risk ? (
                    <Text className="text-xs font-semibold mt-2" style={{ color: risk.color }}>{risk.label}</Text>
                  ) : null}
                  <Text className="text-gray-400 text-xs mt-2">
                    Son aktivite: {selectedPatient.lastSessionDate ? new Date(selectedPatient.lastSessionDate).toLocaleDateString('tr-TR') : 'Yok'}
                  </Text>
                </>
              ) : null}
            </View>

            {thread.length > 0 && (
              <View className="mb-4">
                <Text className="text-gray-700 font-semibold text-sm mb-2">Mesaj geçmişi</Text>
                {thread.map((msg) => (
                  <View key={msg.id} className="bg-white rounded-xl border border-gray-100 p-3 mb-2">
                    {msg.subject ? <Text className="text-gray-900 font-semibold text-sm">{msg.subject}</Text> : null}
                    <Text className="text-gray-600 text-sm mt-1">{msg.content}</Text>
                    <Text className="text-gray-400 text-[10px] mt-2">
                      {new Date(msg.created_at).toLocaleString('tr-TR')}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <Text className="text-gray-700 font-semibold text-sm mb-2">Hızlı şablonlar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {QUICK_TEMPLATES.map((tpl) => (
                <Pressable key={tpl} onPress={() => setContent(tpl)} className="bg-white border border-gray-200 rounded-xl p-3 mr-2 w-56">
                  <Text className="text-gray-600 text-xs" numberOfLines={3}>{tpl}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text className="text-gray-700 font-semibold text-sm mb-2">Mesaj Türü</Text>
            <View className="flex-row mb-4">
              {MESSAGE_TYPES.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setMessageType(t.id)}
                  className={`flex-1 items-center py-3 rounded-xl mr-2 border ${messageType === t.id ? 'bg-primary/10 border-primary/30' : 'bg-white border-gray-200'}`}
                >
                  <Ionicons name={t.icon as 'bulb'} size={20} color={messageType === t.id ? COLORS.primary : COLORS.textTertiary} />
                  <Text className={`text-xs font-semibold mt-1 ${messageType === t.id ? 'text-primary' : 'text-gray-600'}`}>{t.label}</Text>
                </Pressable>
              ))}
            </View>

            <TextInput value={subject} onChangeText={setSubject} placeholder="Konu (isteğe bağlı)" className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-3 text-gray-900" />
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Mesajınız..."
              multiline
              numberOfLines={6}
              className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900 min-h-[140px]"
              textAlignVertical="top"
            />

            <Pressable onPress={handleSend} disabled={sending} className="bg-primary rounded-2xl py-4 items-center mb-10">
              <Text className="text-white font-bold">{sending ? 'Gönderiliyor...' : 'Mesaj Gönder'}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
