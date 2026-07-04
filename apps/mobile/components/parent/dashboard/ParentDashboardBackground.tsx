import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function ParentDashboardBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#FFF7ED', '#FFFBEB', '#FEF3C7', '#FFF7ED']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
