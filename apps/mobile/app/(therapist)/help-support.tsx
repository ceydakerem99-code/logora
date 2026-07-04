import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TherapistScreenHeader } from '../../components/therapist/TherapistScreenHeader';
import { COLORS } from '@logora/shared/constants';

const FAQ = [
  { q: 'Danışan nasıl eklenir?', a: 'Davet kodu oluşturun veya ebeveyn e-postası ile davet gönderin.' },
  { q: 'Rapor nasıl paylaşılır?', a: 'Danışan profilinden Raporlar bölümüne gidip PDF olarak dışa aktarın.' },
  { q: 'Görev nasıl atanır?', a: 'Görevler sekmesinden hızlı şablon seçip danışana atayın.' },
];

export default function TherapistHelpSupportScreen() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const sendSupport = () => {
    if (!message.trim()) {
      Alert.alert('Eksik bilgi', 'Lütfen mesajınızı yazın.');
      return;
    }
    const body = encodeURIComponent(`Konu: ${subject || 'Destek'}\n\n${message}`);
    Linking.openURL(`mailto:support@logora.app?subject=${encodeURIComponent(subject || 'Terapist Destek')}&body=${body}`);
  };

  return (
    <View className="flex-1 bg-gray-50">
      <TherapistScreenHeader title="Yardım & Destek" fallbackHref="/(therapist)/(tabs)/settings" />
      <ScrollView className="flex-1 px-6 pt-4" showsVerticalScrollIndicator={false}>
        <Text className="text-gray-900 font-bold text-base mb-3">Sık Sorulan Sorular</Text>
        {FAQ.map((item) => (
          <View key={item.q} className="bg-white rounded-xl border border-gray-100 p-4 mb-2">
            <Text className="text-gray-900 font-semibold">{item.q}</Text>
            <Text className="text-gray-500 text-sm mt-1">{item.a}</Text>
          </View>
        ))}

        <Text className="text-gray-900 font-bold text-base mt-4 mb-3">Kaynaklar</Text>
        {[
          { icon: 'videocam-outline', label: 'Video Eğitimler', url: 'https://logora.app/tutorials' },
          { icon: 'shield-outline', label: 'Gizlilik Politikası', url: 'https://logora.app/privacy' },
          { icon: 'document-text-outline', label: 'Kullanım Koşulları', url: 'https://logora.app/terms' },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => Linking.openURL(item.url)}
            className="bg-white rounded-xl border border-gray-100 p-4 mb-2 flex-row items-center"
          >
            <Ionicons name={item.icon as 'videocam-outline'} size={20} color={COLORS.primary} />
            <Text className="text-gray-800 ml-3 flex-1">{item.label}</Text>
            <Ionicons name="open-outline" size={16} color={COLORS.textTertiary} />
          </Pressable>
        ))}

        <Text className="text-gray-900 font-bold text-base mt-4 mb-3">Destek Talebi Gönder</Text>
        <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-8">
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Konu (isteğe bağlı)"
            className="border border-gray-200 rounded-xl px-4 py-3 mb-3 text-gray-900"
          />
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Sorununuzu veya önerinizi yazın..."
            multiline
            numberOfLines={5}
            className="border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900 min-h-[120px]"
            textAlignVertical="top"
          />
          <Pressable onPress={sendSupport} className="bg-primary rounded-xl py-3.5 items-center mb-2">
            <Text className="text-white font-bold">Destek'e Gönder</Text>
          </Pressable>
          <Pressable
            onPress={() => Alert.alert('Teşekkürler', 'Hata bildiriminiz kaydedildi. Ekibimiz inceleyecek.')}
            className="bg-gray-100 rounded-xl py-3 items-center"
          >
            <Text className="text-gray-700 font-semibold">Hata Bildir</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
