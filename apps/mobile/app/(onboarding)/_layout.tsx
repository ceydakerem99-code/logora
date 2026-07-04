import { Stack } from 'expo-router';
import { AuthGuard } from '../../components/AuthGuard';

export default function OnboardingLayout() {
  return (
    <AuthGuard allowedGroup="onboarding">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="parent" />
        <Stack.Screen name="adult" />
        <Stack.Screen name="therapist" />
        <Stack.Screen name="disorder-select" />
      </Stack>
    </AuthGuard>
  );
}
