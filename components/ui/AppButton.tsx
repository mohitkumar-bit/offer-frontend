import React from 'react';
import {
  ActivityIndicator,
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  StyleProp
} from 'react-native';
import { AppTheme, Typography } from '@/constants/theme';

type AppButtonProps = {
  label: string;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'outline' | 'solid';
  size?: 'small' | 'medium' | 'large';
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

export function AppButton({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  size = 'medium',
  style,
  labelStyle
}: AppButtonProps) {
  const isPrimary = variant === 'primary' || variant === 'solid';
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        styles[size],
        isPrimary && styles.primaryButton,
        isOutline && styles.outlineButton,
        (disabled || loading) && styles.disabledButton,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#FFFFFF' : AppTheme.primary} />
      ) : (
        <Text style={[
          styles.label,
          styles[`${size}Label` as keyof typeof styles],
          isPrimary ? styles.primaryLabel : styles.outlineLabel,
          labelStyle
        ]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  small: {
    height: 36,
  },
  medium: {
    height: 48,
  },
  large: {
    height: 54,
  },
  primaryButton: {
    backgroundColor: AppTheme.primary,
    borderColor: AppTheme.primary,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderColor: AppTheme.primary,
  },
  disabledButton: {
    opacity: 0.5,
  },
  label: {
    fontWeight: '700',
  },
  smallLabel: {
    fontSize: Typography.sm,
  },
  mediumLabel: {
    fontSize: Typography.md,
  },
  largeLabel: {
    fontSize: Typography.md,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
  outlineLabel: {
    color: AppTheme.primary,
  },
});

