import React from 'react';
import { StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography, cardShadowSoft } from '@/constants/theme';

type AuthLogoProps = {
  variant?: 'light' | 'dark';
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
};

export function AuthLogo({ variant = 'light', size = 'lg', style }: AuthLogoProps) {
  const isLight = variant === 'light';
  const isLarge = size === 'lg';
  const markSize = isLarge ? 72 : 56;
  const iconSize = isLarge ? 34 : 26;

  return (
    <View style={[styles.wrap, style]}>
      <View
        style={[
          styles.mark,
          cardShadowSoft,
          {
            width: markSize,
            height: markSize,
            borderRadius: isLarge ? 22 : 18,
          },
        ]}>
        <MaterialIcons name="local-offer" size={iconSize} color={AppTheme.primary} />
      </View>
      <Text
        style={[
          styles.brand,
          isLarge ? styles.brandLg : styles.brandMd,
          { color: isLight ? AppTheme.textInverse : AppTheme.text },
        ]}>
        Offerdisk
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  mark: {
    backgroundColor: AppTheme.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brand: {
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  brandLg: {
    fontSize: Typography.xxl,
  },
  brandMd: {
    fontSize: Typography.xl,
  },
});
