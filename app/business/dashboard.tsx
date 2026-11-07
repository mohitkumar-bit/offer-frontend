import React from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { AppTheme, Typography } from '@/constants/theme';
import { AppGradient } from '@/components/ui/AppGradient';

export default function BusinessDashboardScreen() {
  const router = useRouter();
  const { businesses, user, refreshAllData } = useAuth();
  const [activeBusinessId, setActiveBusinessId] = React.useState<string | null>(
    businesses.length > 0 ? businesses[0]._id : null
  );
  const scrollBottom = useScrollBottomPadding();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const business = businesses.find(b => b._id === activeBusinessId) || businesses[0];
  const isApproved = business?.status === 'Approved';
  const isPending = business?.status === 'Pending';
  const isRejected = business?.status === 'Rejected';

  const menuItems = [
    { id: '1', title: 'Offers & Coupons', icon: 'local-offer', route: ROUTES.BUSINESS.OFFERS },
    { id: '2', title: 'Business Details', icon: 'add-business', route: ROUTES.BUSINESS.EDIT },
    { id: '3', title: 'Registration Requests', icon: 'assignment-turned-in', route: ROUTES.BUSINESS.REGISTRATION_REQUESTS },
  ];

  if (businesses.length === 0) {
    return (
      <SafeScreen style={styles.container} withHeader>
        <AppHeader title="" variant="primary" />
        <View style={styles.emptyContainer}>
          <MaterialIcons name="business" size={80} color={AppTheme.primary} />
          <Text style={styles.emptyTitle}>No Business Registered</Text>
          <Text style={styles.emptySubtitle}>You need to create a business first to access this dashboard.</Text>
          <AppButton
            label="Add Store"
            onPress={() => router.replace(ROUTES.PROFILE.BUSINESS_OWNER as never)}
            style={styles.createBtn}
          />
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title=""
        variant="primary"
        rightElement={
          <Pressable
            style={styles.addStoreBtn}
            onPress={() => router.push(ROUTES.PROFILE.BUSINESS_OWNER as never)}>
            <MaterialIcons name="add" size={18} color={AppTheme.textInverse} />
            <Text style={styles.addStoreText}>Add Store</Text>
          </Pressable>
        }
      />

      {/* Business Switcher */}
      {businesses.length > 1 && (
        <View style={styles.switcherContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.switcherScroll}>
            {businesses.map((biz) => (
              <Pressable
                key={biz._id}
                onPress={() => setActiveBusinessId(biz._id)}
                style={[
                  styles.switcherItem,
                  activeBusinessId === biz._id && styles.switcherItemActive
                ]}>
                <Text style={[
                  styles.switcherText,
                  activeBusinessId === biz._id && styles.switcherTextActive
                ]}>
                  {biz.shopName}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
        }>

        {/* Approval status banner */}
        {isPending && (
          <View style={styles.pendingBanner}>
            <MaterialIcons name="hourglass-top" size={28} color="#D97706" />
            <View style={styles.pendingBannerText}>
              <Text style={styles.pendingBannerTitle}>Approval pending</Text>
              <Text style={styles.pendingBannerSubtitle}>
                Your business registration is under admin review. You can manage details, but offers cannot be submitted until approved.
              </Text>
            </View>
          </View>
        )}

        {isRejected && (
          <View style={styles.rejectedBanner}>
            <MaterialIcons name="cancel" size={28} color={AppTheme.error} />
            <View style={styles.pendingBannerText}>
              <Text style={styles.rejectedBannerTitle}>Registration rejected</Text>
              <Text style={styles.pendingBannerSubtitle}>
                Your business request was rejected. Update your details and contact support if needed.
              </Text>
            </View>
          </View>
        )}

        {/* Profile Card */}
        <Pressable
          style={({ pressed }) => [styles.profileCard, pressed && styles.pressed]}
          onPress={() => router.push({ pathname: ROUTES.BUSINESS.EDIT, params: { id: business._id } } as any)}>
          <AppGradient variant="header" />
          <View style={styles.profileCardInner}>
          <Image
            source={{ uri: business.thumbnail || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=200&auto=format&fit=crop' }}
            style={styles.avatar}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.shopName}>{business.shopName?.toUpperCase() || 'N/A'}</Text>
            <Text style={styles.shopLocation}>{business.location || 'N/A'}</Text>
            <Text style={styles.shopPhone}>{business.phone || 'N/A'}</Text>
          </View>
          </View>
        </Pressable>

        {/* Menu Items */}
        <View style={styles.menuList}>
          {menuItems.map((item) => (
            <Pressable
              key={item.id}
              style={styles.menuItem}
              onPress={() => router.push(item.route as never)}>
              <View style={styles.menuIconWrapper}>
                <MaterialIcons name={item.icon as any} size={22} color={AppTheme.primary} />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#000" />
            </Pressable>
          ))}
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Pressable
              style={styles.infoLeft}
              onPress={() => router.push('/business/edit' as never)}>
              <Text style={styles.infoLabel}>Promo Code:</Text>
              <Text style={styles.infoValue}>{business.promoCode || 'N/A'}</Text>
            </Pressable>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoBottomRow}>
            <View style={styles.infoMain}>
              <Pressable
                style={styles.statusRow}
                onPress={() => { /* Add navigation or action for status */ }}>
                <Text style={styles.infoLabel}>Status : </Text>
                <View style={[
                  styles.statusBadge,
                  business.status === 'Approved' ? styles.statusApproved :
                    business.status === 'Pending' ? styles.statusPending : styles.statusRejected
                ]}>
                  <MaterialIcons
                    name={business.status === 'Approved' ? "check-circle" : "info"}
                    size={14}
                    color={business.status === 'Approved' ? "#10B981" : "#F59E0B"}
                  />
                  <Text style={[
                    styles.statusBadgeText,
                    business.status === 'Approved' ? styles.statusTextApproved :
                      business.status === 'Pending' ? styles.statusTextPending : styles.statusTextRejected
                  ]}>
                    {business.status || 'Pending'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => router.push('/business/edit' as never)}
                style={{ marginTop: 12 }}>
                <Text style={styles.infoLabel}>Business Type:</Text>
                <Text style={styles.infoValue}>{business.businessType}</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/business/edit' as never)}
                style={{ marginTop: 12 }}>
                <Text style={styles.infoLabel}>Email : </Text>
                <Text style={styles.infoValue}>{business.email}</Text>
              </Pressable>
            </View>
            <Pressable
              onPress={() => { }}
              style={({ pressed }) => pressed && styles.pressed}>
              <Image
                source={{ uri: business.thumbnail || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=200&auto=format&fit=crop' }}
                style={styles.shopThumbnail}
              />
            </Pressable>
          </View>
        </View>

        {/* Add Offers Button */}
        <AppButton
          label={isApproved ? 'Add Offers' : 'Submit offers after approval'}
          onPress={() => router.push({ pathname: ROUTES.BUSINESS.ADD_OFFER, params: { id: business._id } } as any)}
          size="large"
          disabled={!isApproved}
        />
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
    paddingTop: 12,
    paddingBottom: 32,
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  rejectedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  pendingBannerText: {
    flex: 1,
  },
  pendingBannerTitle: {
    fontSize: Typography.md,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 4,
  },
  rejectedBannerTitle: {
    fontSize: Typography.md,
    fontWeight: '800',
    color: AppTheme.error,
    marginBottom: 4,
  },
  pendingBannerSubtitle: {
    fontSize: Typography.sm,
    color: '#78716C',
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: AppTheme.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: Typography.sm,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  createBtn: {
    marginTop: 24,
    paddingHorizontal: 32,
  },
  profileCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  profileCardInner: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  shopName: {
    fontSize: Typography.xl,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  shopLocation: {
    fontSize: Typography.sm,
    color: '#FFFFFF',
    marginTop: 2,
    opacity: 0.9,
  },
  shopPhone: {
    fontSize: Typography.sm,
    color: '#FFFFFF',
    marginTop: 1,
    opacity: 0.9,
  },
  menuList: {
    gap: 6,
    marginBottom: 20,
  },
  menuItem: {
    backgroundColor: AppTheme.surface,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  menuIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTitle: {
    flex: 1,
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.text,
  },
  infoCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: AppTheme.border,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLeft: {
    flex: 1,
  },
  infoLabel: {
    fontSize: Typography.sm,
    fontWeight: '500',
    color: '#4B5563',
  },
  infoValue: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: '#000',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  infoBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoMain: {
    flex: 1,
    paddingRight: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    gap: 4,
    marginLeft: 4,
  },
  statusApproved: {
    backgroundColor: '#D1FAE5',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusRejected: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: Typography.xs,
    fontWeight: '600',
  },
  statusTextApproved: {
    color: '#059669',
  },
  statusTextPending: {
    color: '#D97706',
  },
  statusTextRejected: {
    color: AppTheme.error,
  },
  shopThumbnail: {
    width: 100,
    height: 80,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  switcherContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  switcherScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  switcherItem: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: AppTheme.surfaceMuted,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  switcherItemActive: {
    backgroundColor: AppTheme.primary,
    borderColor: AppTheme.primary,
  },
  switcherText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: '#4B5563',
  },
  switcherTextActive: {
    color: '#FFFFFF',
  },
  addStoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  addStoreText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.textInverse,
  },
});

