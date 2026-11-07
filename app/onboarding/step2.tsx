import React from 'react';
import { Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/layout/AuthScreen';
import { AppButton } from '../../components/ui/AppButton';
import { ROUTES } from '../../constants/routes';

export default function OnboardingTwoScreen() {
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
          <Text style={styles.heading}>Save More with</Text>
          <Text style={[styles.heading, styles.highlight]}>Local Coupons</Text>
          <Text style={[styles.subHeading]}>Flat 10% - 50% OFF</Text>
          <Text style={styles.bodyText}>
            Discover nearby shops offering real-time discounts and coupon deals based on your
            location and category.
          </Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>
        <AppButton label="Next" onPress={() => router.push(ROUTES.ONBOARDING.STEP3 as any)} />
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
  subHeading: {
    marginTop: 12,
    fontSize: Typography.lg,
    fontWeight: '700',
    color: '#F87171',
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

