import { Stack } from 'expo-router';
import { AuthGuard } from '../../components/AuthGuard';

export default function TherapistLayout() {
  return (
    <AuthGuard allowedGroup="therapist">
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="patients" options={{ animation: 'none' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
        <Stack.Screen name="patient-detail" />
        <Stack.Screen name="reports" />
        <Stack.Screen name="voice-comparison" />
        <Stack.Screen name="custom-exercise" />
        <Stack.Screen name="communicate" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="plan-builder" />
        <Stack.Screen name="profile-edit" />
        <Stack.Screen name="account" />
        <Stack.Screen name="subscription" />
        <Stack.Screen name="notification-settings" />
        <Stack.Screen name="help-support" />
        <Stack.Screen name="assign-task" />
        <Stack.Screen name="patient-timeline" />
        <Stack.Screen name="community-post" />
      </Stack>
    </AuthGuard>
  );
}
