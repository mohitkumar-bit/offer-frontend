
import React from 'react';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/layout/AuthScreen';
import { AppButton } from '@/components/ui/AppButton';
import { ROUTES } from '../../constants/routes';

export default function LoginEntryScreen() {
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
          <Text style={styles.heading}>Discover</Text>
          <Text style={[styles.heading, styles.highlight]}>Local Deals</Text>
          <Text style={[styles.heading]}>Near You</Text>
          <Text style={styles.bodyText}>
            Find nearby shops offering exclusive coupons and discounts based on your location.
          </Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <AppButton label="Login" onPress={() => router.push(ROUTES.AUTH.VERIFY)} />
        <AppButton
          label="Sign Up"
          variant="outline"
          onPress={() => router.push(ROUTES.AUTH.SIGNUP)}
        />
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
    width: 230,
    height: 230,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  highlight: {
    color: '#FACC15',
  },
  bodyText: {
    marginTop: 16,
    fontSize: 14,
    lineHeight: 20,
    color: '#E5E7EB',
  },
  bottom: {
    gap: 12,
  },
});

