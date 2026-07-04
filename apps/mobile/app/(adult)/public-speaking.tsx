import { useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PUBLIC_SPEAKING_MODES } from '../../lib/adult/scenarios';
import { AdultCard, useAdultTheme } from '../../components/adult';

export default function PublicSpeakingScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const [selectedMode, setSelectedMode] = useState<string | null>(null);

  const mode = PUBLIC_SPEAKING_MODES.find((m) => m.id === selectedMode);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Pressable onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </Pressable>
        <View>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700' }}>Topluluk Önünde Konuşma</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>Profesyonel konuşma pratiği</Text>
        </View>
      </View>

      <ScrollView style={{ padding: 20 }}>
        {!selectedMode ? (
          PUBLIC_SPEAKING_MODES.map((m) => (
            <Pressable key={m.id} onPress={() => setSelectedMode(m.id)}>
              <AdultCard style={{ marginBottom: 12 }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>{m.title}</Text>
                <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 4 }}>{m.description}</Text>
                <Text style={{ color: theme.primary, fontSize: 12, marginTop: 8 }}>{m.durationMinutes} dk · {m.prompts.length} aşama</Text>
              </AdultCard>
            </Pressable>
          ))
        ) : mode && (
          <View>
            <AdultCard style={{ marginBottom: 16 }}>
              <Text style={{ color: theme.text, fontWeight: '700', fontSize: 18, marginBottom: 8 }}>{mode.title}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 14, marginBottom: 16 }}>{mode.description}</Text>
              {mode.prompts.map((prompt, i) => (
                <View key={i} style={{ flexDirection: 'row', marginBottom: 10 }}>
                  <Text style={{ color: theme.primary, fontWeight: '700', marginRight: 8 }}>{i + 1}.</Text>
                  <Text style={{ color: theme.text, flex: 1, fontSize: 14 }}>{prompt}</Text>
                </View>
              ))}
            </AdultCard>
            <Pressable
              onPress={() => router.push({
                pathname: '/(adult)/session/[id]',
                params: { id: 'public-speaking', mode: mode.id, text: mode.prompts[0] },
              })}
              style={{ backgroundColor: theme.primary, borderRadius: 14, padding: 16, alignItems: 'center' }}
            >
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 16 }}>Seansa Başla</Text>
            </Pressable>
            <Pressable onPress={() => setSelectedMode(null)} style={{ padding: 16, alignItems: 'center' }}>
              <Text style={{ color: theme.textMuted }}>Geri</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
