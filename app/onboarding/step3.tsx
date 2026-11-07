import React from 'react';
import { Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/layout/AuthScreen';
import { AppButton } from '../../components/ui/AppButton';
import { ROUTES } from '../../constants/routes';

export default function OnboardingThreeScreen() {
  const router = useRouter();

  return (
    <AuthScreen withScroll={false}>
      <View style={styles.top}>
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('@/assets/images/react-logo.png')}
            style={styles.illustration}
            contentFit="contain"
          />
        </View>

        <View>
          <Text style={styles.heading}>Explore</Text>
          <Text style={[styles.heading, styles.highlight]}>Nearby Shop Deals</Text>
          <Text style={styles.bodyText}>
            Login to explore local shop offers and coupons available around your location. Browse as
            a customer by default or apply to become a Business Owner anytime.
          </Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
        <AppButton label="Get Started" onPress={() => router.push(ROUTES.AUTH.LOGIN as any)} />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    flex: 1,
    justifyContent: 'center',
  },
  illustrationWrapper: {
    alignItems: 'center',
    marginBottom: 32,
  },
  illustration: {
    width: 220,
    height: 220,
  },
  heading: {
    fontSize: Typography.display,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  highlight: {
    color: '#FACC15',
  },
  bodyText: {
    marginTop: 16,
    fontSize: Typography.sm,
    lineHeight: 20,
    color: '#E5E7EB',
  },
  bottom: {
    gap: 18,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4B5563',
  },
  dotActive: {
    width: 22,
    backgroundColor: '#F43F5E',
  },
});

