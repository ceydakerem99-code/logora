import { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { speak } from '../../lib/safeSpeech';
import { useAdultTheme } from './AdultThemeProvider';

interface Props {
  expectedText: string;
  weakestPhoneme: string | null;
  beforeScore: number;
  afterScore?: number | null;
  onRetry: () => void;
  autoPlay?: boolean;
}

export function CorrectiveLoopPanel({
  expectedText, weakestPhoneme, beforeScore, afterScore, onRetry, autoPlay = true,
}: Props) {
  const theme = useAdultTheme();
  const [played, setPlayed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playCorrect = useCallback(async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    const ok = await speak(expectedText, { language: 'tr-TR', rate: 0.82 });
    setIsPlaying(false);
    if (ok) {
      setPlayed(true);
    } else {
      Alert.alert(
        'Ses çalınamadı',
        'Doğru telaffuz oynatılamadı. Ses seviyesini kontrol edin ve tekrar deneyin.',
      );
    }
  }, [expectedText, isPlaying]);

  useEffect(() => {
    if (!autoPlay || !expectedText.trim()) return;
    let cancelled = false;
    setIsPlaying(true);
    speak(expectedText, { language: 'tr-TR', rate: 0.82 }).then((ok) => {
      if (cancelled) return;
      setIsPlaying(false);
      if (ok) setPlayed(true);
    });
    return () => { cancelled = true; };
  }, [autoPlay, expectedText]);

  return (
    <View style={{
      backgroundColor: theme.warning + '18', borderRadius: 14, padding: 16,
      borderWidth: 1, borderColor: theme.warning + '44', marginBottom: 16,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Ionicons name="alert-circle" size={20} color={theme.warning} />
        <Text style={{ color: theme.warning, fontWeight: '700', marginLeft: 8 }}>Düzeltme Gerekli</Text>
      </View>

      {weakestPhoneme && (
        <Text style={{ color: theme.text, marginBottom: 8 }}>
          Zayıf fonem: <Text style={{ fontWeight: '800', color: theme.error }}>{weakestPhoneme.toUpperCase()}</Text>
        </Text>
      )}

      <Text style={{ color: theme.textSecondary, fontSize: 14, marginBottom: 12, lineHeight: 22 }}>
        {expectedText}
      </Text>

      <Pressable
        onPress={playCorrect}
        disabled={isPlaying}
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
          backgroundColor: theme.surface, borderRadius: 10, padding: 12, marginBottom: 12,
          opacity: isPlaying ? 0.7 : 1,
        }}
      >
        {isPlaying ? (
          <ActivityIndicator size="small" color={theme.primary} />
        ) : (
          <Ionicons name={played ? 'refresh' : 'volume-high'} size={20} color={theme.primary} />
        )}
        <Text style={{ color: theme.primary, fontWeight: '600', marginLeft: 8 }}>
          {isPlaying ? 'Oynatılıyor...' : played ? 'Doğru telaffuzu tekrar dinle' : 'Doğru telaffuzu dinle'}
        </Text>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <View style={{ flex: 1, backgroundColor: theme.surface, borderRadius: 10, padding: 10, alignItems: 'center' }}>
          <Text style={{ color: theme.textMuted, fontSize: 11 }}>Önce</Text>
          <Text style={{ color: theme.error, fontWeight: '800', fontSize: 20 }}>%{beforeScore}</Text>
        </View>
        {afterScore != null && (
          <View style={{ flex: 1, backgroundColor: theme.surface, borderRadius: 10, padding: 10, alignItems: 'center' }}>
            <Text style={{ color: theme.textMuted, fontSize: 11 }}>Sonra</Text>
            <Text style={{ color: theme.success, fontWeight: '800', fontSize: 20 }}>%{afterScore}</Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={onRetry}
        style={{ backgroundColor: theme.primary, borderRadius: 10, padding: 14, alignItems: 'center' }}
      >
        <Text style={{ color: '#FFF', fontWeight: '700' }}>Tekrar Dene</Text>
      </Pressable>
    </View>
  );
}
