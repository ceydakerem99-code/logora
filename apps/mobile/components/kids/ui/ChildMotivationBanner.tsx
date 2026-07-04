import { View, Text, StyleSheet } from 'react-native';
import { CHILD_UI } from './ChildDesignSystem';

interface ChildMotivationBannerProps {
  message?: string;
}

export function ChildMotivationBanner({
  message = 'Pes etmek yok! Her gün biraz daha ilerliyorsun!',
}: ChildMotivationBannerProps) {
  return (
    <View style={styles.banner}>
      <Text style={styles.lion}>🦁</Text>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CHILD_UI.yellowBg,
    borderRadius: CHILD_UI.radius,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: CHILD_UI.yellow,
    gap: 12,
  },
  lion: { fontSize: 36 },
  text: { flex: 1, fontSize: 14, fontWeight: '700', color: '#92400E', lineHeight: 20 },
});
