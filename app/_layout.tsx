import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { View, Text } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (isLoading) return;

    const firstSegment = segments[0] as string;
    const inAuthGroup = firstSegment === 'auth' ||
      firstSegment === 'onboarding' ||
      firstSegment === 'login' ||
      firstSegment === 'signup' ||
      firstSegment === 'onboarding-2' ||
      firstSegment === 'onboarding-3';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated and trying to access protected screens
      router.replace('/auth/login' as any);
    } else if (user && inAuthGroup) {
      // Redirect to tabs if authenticated and on auth screens
      router.replace('/(tabs)' as any);
    }
  }, [user, isLoading, segments]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Entry & auth flow */}
        <Stack.Screen name="onboarding/index" />
        <Stack.Screen name="onboarding/step2" />
        <Stack.Screen name="onboarding/step3" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="auth/verify" />

        {/* Offer flows */}
        <Stack.Screen name="fashion-offers" />
        <Stack.Screen name="offer-detail" />

        {/* Profile flows */}
        <Stack.Screen name="business-dashboard" />
        <Stack.Screen name="profile-recently-viewed" />
        <Stack.Screen name="profile-reviews" />
        <Stack.Screen name="profile-business-owner" />
        <Stack.Screen name="profile-account" />

        {/* Main app tabs */}
        <Stack.Screen name="(tabs)" />

        {/* Example modal keeps default header */}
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
