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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';

export default function BusinessDashboardScreen() {
  const router = useRouter();
  const { businesses, user, refreshAllData } = useAuth();
  const [activeBusinessId, setActiveBusinessId] = React.useState<string | null>(
    businesses.length > 0 ? businesses[0]._id : null
  );
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const business = businesses.find(b => b._id === activeBusinessId) || businesses[0];

  const menuItems = [
    { id: '1', title: 'Offers & Coupons', icon: 'local-offer', route: ROUTES.BUSINESS.OFFERS },
    { id: '2', title: 'Business Details', icon: 'add-business', route: ROUTES.BUSINESS.EDIT },
    { id: '3', title: 'Registration Requests', icon: 'assignment-turned-in', route: '/registration-requests' }, // Assuming this route exists
    { id: '4', title: 'Employees', icon: 'person-search', route: ROUTES.BUSINESS.EMPLOYEES },
  ];

  if (businesses.length === 0) {
    return (
      <View style={styles.container}>
        <AppHeader title="Business Dashboard" />
        <View style={styles.emptyContainer}>
          <MaterialIcons name="business" size={80} color="#DC2626" />
          <Text style={styles.emptyTitle}>No Business Registered</Text>
          <Text style={styles.emptySubtitle}>You need to create a business first to access this dashboard.</Text>
          <AppButton
            label="Setup Business"
            onPress={() => router.replace(ROUTES.PROFILE.BUSINESS_OWNER as never)}
            style={styles.createBtn}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title="Business Dashboard"
        rightElement={
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable onPress={() => router.push(ROUTES.PROFILE.BUSINESS_OWNER as never)}>
              <MaterialIcons name="add-circle-outline" size={24} color="#000" />
            </Pressable>
            <MaterialIcons name="settings" size={24} color="#000" />
          </View>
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
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#DC2626" />
        }>

        {/* Profile Card */}
        <Pressable
          style={({ pressed }) => [styles.profileCard, pressed && styles.pressed]}
          onPress={() => router.push({ pathname: ROUTES.BUSINESS.EDIT, params: { id: business._id } } as any)}>
          <Image
            source={{ uri: business.thumbnail || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=200&auto=format&fit=crop' }}
            style={styles.avatar}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.shopName}>{business.shopName?.toUpperCase() || 'N/A'}</Text>
            <Text style={styles.shopLocation}>{business.location || 'N/A'}</Text>
            <Text style={styles.shopPhone}>{business.phone || 'N/A'}</Text>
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
                <MaterialIcons name={item.icon as any} size={22} color="#000" />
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
            <View style={styles.infoRight}>
              <Pressable
                style={({ pressed }) => [styles.employeesPill, pressed && styles.pressedPill]}
                onPress={() => router.push(ROUTES.BUSINESS.EMPLOYEES as never)}>
                <MaterialIcons name="person-search" size={16} color="#000" />
                <Text style={styles.pillText}>Employees</Text>
              </Pressable>
            </View>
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
          label="Add Offers"
          onPress={() => router.push({ pathname: ROUTES.BUSINESS.ADD_OFFER, params: { id: business._id } } as any)}
          size="large"
        />
        <View style={{ height: Math.max(24, insets.bottom + 10) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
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
    backgroundColor: '#DC2626',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  shopLocation: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 2,
    opacity: 0.9,
  },
  shopPhone: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 1,
    opacity: 0.9,
  },
  menuList: {
    gap: 6,
    marginBottom: 20,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  menuIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
  infoRight: {
    alignItems: 'flex-end',
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4B5563',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginTop: 2,
  },
  employeesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#000',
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
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextApproved: {
    color: '#059669',
  },
  statusTextPending: {
    color: '#D97706',
  },
  statusTextRejected: {
    color: '#DC2626',
  },
  shopThumbnail: {
    width: 100,
    height: 80,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  pressedPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 4,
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
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  switcherItemActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  switcherText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  switcherTextActive: {
    color: '#FFFFFF',
  },
});

