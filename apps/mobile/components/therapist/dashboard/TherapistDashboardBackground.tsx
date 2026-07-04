import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function TherapistDashboardBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#F8FAFC', '#EFF6FF', '#F1F5F9', '#F8FAFC']}
        locations={[0, 0.3, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
