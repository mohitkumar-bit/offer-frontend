import React from 'react';
import { Pressable, StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTheme, Typography } from '@/constants/theme';
import { AppGradient } from '@/components/ui/AppGradient';

type AppHeaderProps = {
  title: string;
  variant?: 'light' | 'primary';
  showBack?: boolean;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  extended?: boolean;
};

export function AppHeader({
  title,
  variant = 'light',
  showBack = true,
  onBack,
  rightElement,
  style,
  extended = false,
}: AppHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isPrimary = variant === 'primary';
  const iconColor = isPrimary ? AppTheme.textInverse : AppTheme.text;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View
      style={[
        styles.header,
        isPrimary && styles.headerPrimary,
        extended && styles.headerExtended,
        { paddingTop: Math.max(12, insets.top) },
        style,
      ]}>
      {isPrimary && <AppGradient variant="header" />}

      <View style={styles.headerContent}>
        <View style={styles.side}>
          {showBack ? (
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [
                styles.backButton,
                isPrimary && pressed && styles.backButtonPrimaryPressed,
                !isPrimary && pressed && styles.backButtonLightPressed,
              ]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Go back">
              <MaterialIcons name="arrow-back" size={22} color={iconColor} />
            </Pressable>
          ) : (
            <View style={styles.sidePlaceholder} />
          )}
        </View>

        {title ? (
          <Text
            style={[styles.headerTitle, isPrimary && styles.headerTitlePrimary]}
            numberOfLines={1}>
            {title}
          </Text>
        ) : (
          <View style={styles.headerTitleSpacer} />
        )}

        <View style={[styles.side, styles.sideRight]}>
          {rightElement ?? <View style={styles.sidePlaceholder} />}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: AppTheme.surface,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.borderLight,
  },
  headerPrimary: {
    borderBottomWidth: 0,
    paddingBottom: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  headerExtended: {
    paddingBottom: 28,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  side: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  sideRight: {
    width: 'auto',
    minWidth: 40,
    alignItems: 'flex-end',
  },
  sidePlaceholder: {
    width: 40,
    height: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPrimaryPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  backButtonLightPressed: {
    backgroundColor: AppTheme.surfaceMuted,
  },
  headerTitle: {
    flex: 1,
    fontSize: Typography.xl,
    fontWeight: '700',
    color: AppTheme.text,
    textAlign: 'center',
  },
  headerTitleSpacer: {
    flex: 1,
  },
  headerTitlePrimary: {
    fontSize: Typography.xl,
    color: AppTheme.textInverse,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
