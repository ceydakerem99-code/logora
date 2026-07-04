import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { VoiceHistoryEntry } from '../../../lib/parent/types';

interface KidsProfileVoiceHistoryProps {
  entries: VoiceHistoryEntry[];
  onSeeAll?: () => void;
}

export function KidsProfileVoiceHistory({ entries, onSeeAll }: KidsProfileVoiceHistoryProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const handlePlay = async (entry: VoiceHistoryEntry) => {
    if (!entry.audioUri) {
      Alert.alert('Kayıt yok', 'Bu kaydın ses dosyası yok.');
      return;
    }

    try {
      if (playingId === entry.id) {
        await soundRef.current?.stopAsync();
        await soundRef.current?.unloadAsync();
        soundRef.current = null;
        setPlayingId(null);
        return;
      }

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync({ uri: entry.audioUri });
      soundRef.current = sound;
      setPlayingId(entry.id);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
          sound.unloadAsync().catch(() => {});
          soundRef.current = null;
        }
      });
      await sound.playAsync();
    } catch {
      Alert.alert('Oynatma', 'Bu kayıt oynatılamadı.');
      setPlayingId(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Ses Geçmişi</Text>
        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <Text style={styles.seeAll}>Tümünü gör</Text>
          </Pressable>
        )}
      </View>

      {entries.length === 0 ? (
        <Text style={styles.empty}>Henüz kayıt yok. Oyun oyna, sesini burada duy!</Text>
      ) : (
        entries.map((entry) => (
          <View key={entry.id} style={styles.row}>
            <View style={styles.rowBody}>
              <Text style={styles.word} numberOfLines={1}>
                "{entry.expectedText}"
              </Text>
              <Text style={styles.meta}>
                {new Date(entry.timestamp).toLocaleDateString('tr-TR')} · Skor {entry.overallScore}
              </Text>
            </View>
            <Pressable
              onPress={() => handlePlay(entry)}
              style={[styles.playBtn, playingId === entry.id && styles.playBtnActive]}
            >
              <Text style={styles.playIcon}>{playingId === entry.id ? '⏸' : '▶'}</Text>
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#1D4ED8' },
  seeAll: { fontSize: 12, fontWeight: '800', color: '#3B82F6' },
  empty: { fontSize: 12, fontWeight: '600', color: '#6B7280', fontStyle: 'italic', textAlign: 'center', paddingVertical: SPACING.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  rowBody: { flex: 1 },
  word: { fontSize: 14, fontWeight: '800', color: '#1E3A8A' },
  meta: { fontSize: 10, fontWeight: '600', color: '#64748B', marginTop: 4 },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  playBtnActive: { backgroundColor: '#1D4ED8' },
  playIcon: { color: '#fff', fontSize: 16, fontWeight: '900' },
});
