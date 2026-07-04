import { Stack } from 'expo-router';

export default function WorldLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="[id]" />
      <Stack.Screen name="hub/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="portal" options={{ animation: 'fade', presentation: 'fullScreenModal' }} />
    </Stack>
  );
}
