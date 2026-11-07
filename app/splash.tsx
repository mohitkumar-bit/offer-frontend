import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeScreen } from '@/components/ui/SafeScreen';

import { ROUTES } from '@/constants/routes';
import { AppTheme, Typography } from '@/constants/theme';
import { AppGradient } from '@/components/ui/AppGradient';
import { AuthLogo } from '@/components/auth/AuthLogo';
import { useAuth } from '@/context/AuthContext';

ExpoSplashScreen.preventAutoHideAsync();

export default function SplashScreen() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    const navigate = async () => {
      await ExpoSplashScreen.hideAsync();

      if (user) {
        router.replace(ROUTES.TABS.ROOT as any);
        return;
      }

      router.replace(ROUTES.AUTH.LOGIN as any);
    };

    const timer = setTimeout(navigate, 2000);
    return () => clearTimeout(timer);
  }, [isLoading, user, router]);

  return (
    <SafeScreen style={styles.container}>
      <AppGradient variant="header" />
      <View style={styles.content}>
        <AuthLogo variant="light" size="lg" />
        <Text style={styles.tagline}>Discover Local Deals Near You</Text>
      </View>

      <ActivityIndicator size="small" color={AppTheme.accent} style={styles.loader} />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.primaryDeep,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  content: {
    alignItems: 'center',
    zIndex: 1,
  },
  tagline: {
    marginTop: 16,
    fontSize: Typography.md,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  loader: {
    position: 'absolute',
    bottom: 60,
    zIndex: 1,
  },
});
