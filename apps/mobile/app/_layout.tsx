import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { View, ActivityIndicator, Linking } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { handleOAuthCallback } from '../lib/authHelpers';
import { BRAND_PURPLE } from '../lib/brand';

SplashScreen.preventAutoHideAsync().catch(() => {});

const SPLASH_FORCE_HIDE_MS = 2500;

export default function RootLayout() {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    initialize();

    const sub = Linking.addEventListener('url', ({ url }) => {
      handleOAuthCallback(url).catch(console.error);
    });

    Linking.getInitialURL().then((url) => {
      if (url) handleOAuthCallback(url).catch(console.error);
    });

    const safetyTimer = setTimeout(() => {
      if (useAuthStore.getState().isLoading) {
        useAuthStore.setState({ isLoading: false });
      }
    }, 5000);

    const splashTimer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, SPLASH_FORCE_HIDE_MS);

    return () => {
      sub.remove();
      clearTimeout(safetyTimer);
      clearTimeout(splashTimer);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BRAND_PURPLE }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(onboarding)" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(adult)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(therapist)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(parent)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(child)" options={{ animation: 'fade' }} />
        <Stack.Screen name="exercise/[id]" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
        <Stack.Screen name="exercise/result" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}
