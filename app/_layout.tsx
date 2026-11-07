import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ROUTES } from '@/constants/routes';

export const unstable_settings = {
  initialRouteName: 'splash',
};

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (isLoading) return;

    const firstSegment = segments[0] as string;
    const secondSegment = segments[1] as string | undefined;
    const isSetupLocation = firstSegment === 'auth' && secondSegment === 'setup-location';
    const inPublicGroup =
      firstSegment === 'splash' ||
      firstSegment === 'auth' ||
      firstSegment === 'onboarding' ||
      firstSegment === 'login' ||
      firstSegment === 'signup' ||
      firstSegment === 'onboarding-2' ||
      firstSegment === 'onboarding-3';

    const needsLocationSetup = Boolean(user && !user.state);

    // Instant redirect to login when session is cleared / token expired
    if (!user && !inPublicGroup) {
      router.replace(ROUTES.AUTH.LOGIN as any);
      return;
    }

    if (needsLocationSetup && !isSetupLocation) {
      router.replace(ROUTES.AUTH.SETUP_LOCATION as any);
      return;
    }

    if (
      user &&
      !isSetupLocation &&
      (firstSegment === 'splash' || firstSegment === 'auth' || firstSegment === 'onboarding')
    ) {
      router.replace('/(tabs)' as any);
    }
  }, [user, isLoading, segments, router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="splash" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="modal"
          options={{ presentation: 'modal', title: 'Modal', headerShown: true }}
        />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ToastProvider>
          <RootLayoutNav />
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
