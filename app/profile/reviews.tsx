import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppTheme, Typography } from '@/constants/theme';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';

export default function ProfileReviewsScreen() {
  const scrollBottom = useScrollBottomPadding();

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="light-content" />
      <AppHeader title="My Reviews" variant="primary" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Your reviews</Text>
        <View style={styles.placeholderCard}>
          <View style={styles.iconWrap}>
            <MaterialIcons name="star-outline" size={32} color={AppTheme.primary} />
          </View>
          <Text style={styles.placeholderTitle}>No reviews yet</Text>
          <Text style={styles.placeholderText}>
            Ratings and feedback you&apos;ve given to shops will appear here.
          </Text>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  placeholderCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: AppTheme.border,
    alignItems: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  placeholderTitle: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
    marginBottom: 6,
  },
  placeholderText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    lineHeight: 20,
    textAlign: 'center',
  },
});
