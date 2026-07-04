import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AddChildCardProps {
  onPress: () => void;
}

export function AddChildCard({ onPress }: AddChildCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="add" size={32} color="#EA580C" />
        </View>
        <Text style={styles.title}>Yeni çocuk ekle</Text>
        <Text style={styles.subtitle}>Başka bir çocuk için güvenli profil oluştur</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 16 },
  card: {
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FED7AA',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '800', color: '#C2410C' },
  subtitle: { fontSize: 13, color: '#A8A29E', marginTop: 6, textAlign: 'center' },
});
