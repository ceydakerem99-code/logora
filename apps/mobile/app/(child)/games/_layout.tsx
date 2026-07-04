import { Stack } from 'expo-router';

export default function GamesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="rocket-voice" />
      <Stack.Screen name="bubble-catch" />
      <Stack.Screen name="crystal-match" />
      <Stack.Screen name="word-bridge" />
      <Stack.Screen name="story-keeper" />
      <Stack.Screen name="rhythm-run" />
      <Stack.Screen name="paint-words" />
      <Stack.Screen name="hidden-chest" />
      <Stack.Screen name="puzzle-boss" />
      <Stack.Screen name="lost-letter" />
    </Stack>
  );
}
