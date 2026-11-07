import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ROUTES } from '../../constants/routes';
import { AppTheme, cardShadow, cardShadowSoft, Typography } from '@/constants/theme';
import { AppGradient } from '@/components/ui/AppGradient';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';

type ProfileItem = {
  id: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
};

const MENU_ITEMS: ProfileItem[] = [
  { id: '1', icon: 'dashboard', label: 'Business Dashboard' },
  { id: '2', icon: 'favorite-border', label: 'Saved Offers' },
  { id: '3', icon: 'history', label: 'Recently Viewed' },
  { id: '4', icon: 'star-border', label: 'Reviews' },
  { id: '5', icon: 'person-outline', label: 'Account Settings' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, businesses } = useAuth();
  const scrollBottom = useScrollBottomPadding(24, true);
  const isVendor = businesses.length > 0;

  const vendorTitle = isVendor
    ? businesses.length === 1
      ? businesses[0].shopName
      : 'Your Businesses'
    : 'Become a Vendor';

  const vendorSubtitle = isVendor
    ? businesses.length === 1
      ? 'Manage your shop and offers'
      : `${businesses.length} shops registered`
    : 'List your shop and start selling';

  const vendorButtonLabel = isVendor ? 'Go to Dashboard' : 'Start Selling';

  const handleVendorPress = () => {
    if (isVendor) {
      router.push(ROUTES.BUSINESS.DASHBOARD as never);
    } else {
      router.push(ROUTES.PROFILE.BUSINESS_OWNER as never);
    }
  };

  const handleItemPress = (item: ProfileItem) => {
    switch (item.label) {
      case 'Business Dashboard':
        if (businesses.length > 0) {
          router.push(ROUTES.BUSINESS.DASHBOARD as never);
        } else {
          router.push(ROUTES.PROFILE.BUSINESS_OWNER as never);
        }
        break;
      case 'Saved Offers':
        router.push(ROUTES.TABS.SAVED as never);
        break;
      case 'Recently Viewed':
        router.push(ROUTES.PROFILE.RECENTLY_VIEWED as never);
        break;
      case 'Reviews':
        router.push(ROUTES.PROFILE.REVIEWS as never);
        break;
      case 'Account Settings':
        router.push(ROUTES.PROFILE.ACCOUNT as never);
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    logout().then(() => router.replace(ROUTES.AUTH.LOGIN));
  };

  return (
    <SafeScreen style={styles.container} withHeader withTabBar>
      <StatusBar barStyle="light-content" />

      <AppHeader title="Profile" variant="primary" showBack={false} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={[styles.profileCard, cardShadow]}>
          <AppGradient variant="header" />
          <View style={styles.profileCardContent}>
            <Pressable
              style={({ pressed }) => [
                styles.editIconButton,
                pressed && styles.editIconButtonPressed,
              ]}
              onPress={() => router.push(ROUTES.PROFILE.ACCOUNT as never)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Edit profile">
              <MaterialIcons name="edit" size={20} color="#FFFFFF" />
            </Pressable>

            <View style={styles.profileRow}>
              <View style={styles.avatarRing}>
                <Image
                  key={user?.avatar}
                  source={{ uri: user?.avatar || 'https://i.pravatar.cc/150?u=guest' }}
                  style={styles.avatar}
                  cachePolicy="none"
                />
              </View>
              <View style={styles.profileInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {user?.name || 'Guest User'}
                  </Text>
                  {isVendor && (
                    <View style={styles.vendorBadge}>
                      <Text style={styles.vendorBadgeText}>Vendor</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.profileEmail} numberOfLines={1}>
                  {user?.email || 'guest@example.com'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Vendor CTA */}
        <View style={[styles.vendorCard, cardShadowSoft]}>
          <AppGradient variant="light" />
          <View style={styles.vendorCardContent}>
            <View style={styles.vendorIconWrap}>
              <MaterialIcons
                name={isVendor ? 'storefront' : 'store'}
                size={22}
                color={AppTheme.primary}
              />
            </View>
            <View style={styles.vendorInfo}>
              <Text style={styles.vendorText}>{vendorTitle}</Text>
              <Text style={styles.vendorSubtext}>{vendorSubtitle}</Text>
            </View>
            <AppButton
              label={vendorButtonLabel}
              size="small"
              onPress={handleVendorPress}
              style={styles.vendorButton}
            />
          </View>
        </View>

        {/* Menu */}
        <Text style={styles.sectionLabel}>Quick links</Text>
        <View style={[styles.list, cardShadowSoft]}>
          {MENU_ITEMS.map((item, index) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.listItem,
                index === MENU_ITEMS.length - 1 && styles.listItemLast,
                pressed && styles.listItemPressed,
              ]}
              onPress={() => handleItemPress(item)}>
              <View style={styles.listLeft}>
                <View style={styles.iconCircle}>
                  <MaterialIcons name={item.icon} size={20} color={AppTheme.primary} />
                </View>
                <Text style={styles.listLabel}>{item.label}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={AppTheme.textMuted} />
            </Pressable>
          ))}
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [styles.logoutCard, pressed && styles.logoutCardPressed]}
          onPress={handleLogout}>
          <View style={styles.logoutIconWrap}>
            <MaterialIcons name="logout" size={20} color={AppTheme.error} />
          </View>
          <Text style={styles.logoutLabel}>Log out</Text>
          <MaterialIcons name="chevron-right" size={22} color="#FCA5A5" />
        </Pressable>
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
    paddingTop: 16,
    paddingBottom: 24,
  },
  profileCard: {
    borderRadius: AppTheme.cardRadius,
    marginBottom: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  profileCardContent: {
    paddingHorizontal: 20,
    paddingVertical: 22,
    position: 'relative',
    zIndex: 1,
  },
  editIconButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  editIconButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 40,
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    padding: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    marginRight: 16,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 33,
    backgroundColor: AppTheme.primarySoft,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  profileName: {
    fontSize: Typography.xxl,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  vendorBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: AppTheme.pillRadius,
  },
  vendorBadgeText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  profileEmail: {
    marginTop: 6,
    fontSize: Typography.md,
    color: 'rgba(255, 255, 255, 0.82)',
  },
  vendorCard: {
    borderRadius: 18,
    marginBottom: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  vendorCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
    position: 'relative',
    zIndex: 1,
  },
  vendorIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorInfo: {
    flex: 1,
  },
  vendorText: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  vendorSubtext: {
    marginTop: 3,
    fontSize: Typography.sm,
    color: AppTheme.textSecondary,
    lineHeight: 20,
  },
  vendorButton: {
    minWidth: 110,
  },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  list: {
    backgroundColor: AppTheme.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppTheme.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppTheme.borderLight,
  },
  listItemLast: {
    borderBottomWidth: 0,
  },
  listItemPressed: {
    backgroundColor: AppTheme.surfaceMuted,
  },
  listLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listLabel: {
    fontSize: Typography.md,
    fontWeight: '500',
    color: AppTheme.text,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 14,
  },
  logoutCardPressed: {
    backgroundColor: '#FEE2E2',
  },
  logoutIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutLabel: {
    flex: 1,
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.error,
  },
});
