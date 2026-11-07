import React, { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppGradient } from '@/components/ui/AppGradient';
import { AuthLogo } from '@/components/auth/AuthLogo';
import { AppTheme, Typography, cardShadowSoft } from '@/constants/theme';

type AuthShellProps = {
  title: string;
  children: ReactNode;
  footerText: string;
  footerLinkText: string;
  onFooterPress: () => void;
};

export function AuthShell({
  title,
  children,
  footerText,
  footerLinkText,
  onFooterPress,
}: AuthShellProps) {
  const scrollBottom = useScrollBottomPadding(24);

  return (
    <SafeScreen style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <AppGradient variant="header" />
        <View style={styles.headerContent}>
          <AuthLogo variant="light" size="lg" />
        </View>
      </View>

      <View style={styles.sheet}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>{title}</Text>

            <View style={styles.formCard}>{children}</View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>{footerText}</Text>
              <TouchableOpacity onPress={onFooterPress} activeOpacity={0.8}>
                <Text style={styles.footerLink}>{footerLinkText}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeScreen>
  );
}

const SHEET_RADIUS = 32;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppTheme.primaryDeep,
  },
  flex: {
    flex: 1,
  },
  header: {
    height: 220,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerContent: {
    alignItems: 'center',
    zIndex: 1,
    paddingTop: 8,
  },
  sheet: {
    flex: 1,
    marginTop: -SHEET_RADIUS,
    backgroundColor: AppTheme.background,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    ...cardShadowSoft,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  title: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    color: AppTheme.text,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 22,
  },
  formCard: {
    gap: 14,
  },
  footer: {
    marginTop: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 8,
  },
  footerText: {
    fontSize: Typography.sm,
    color: AppTheme.textSecondary,
  },
  footerLink: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.primary,
  },
});
