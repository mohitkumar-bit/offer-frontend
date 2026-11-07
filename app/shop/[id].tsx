import React, { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/ui/AppHeader';
import { SearchBar } from '../../components/ui/SearchBar';
import { CouponCard } from '../../components/cards/CouponCard';
import { ROUTES } from '../../constants/routes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { useAuth } from '../../context/AuthContext';
import couponService, { Coupon } from '../../services/coupon.service';
import { AppTheme, Typography } from '@/constants/theme';
import { isOfferExpired } from '@/utils/offerFilters';

export default function ShopOffersScreen() {
  const router = useRouter();
  const { id, shopName } = useLocalSearchParams<{ id: string; shopName?: string }>();
  const { toggleSaveOffer, savedOffers, allBusinesses, refreshAllData } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [offers, setOffers] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const business = allBusinesses.find((b) => b._id === id);
  const displayName = shopName || business?.shopName || 'Shop';

  const fetchShopOffers = async () => {
    try {
      const data = await couponService.getAllCoupons({ businessId: id });
      const activeOffers = (data || []).filter((o) => !isOfferExpired(o.expiryDate));
      setOffers(activeOffers);
    } catch (error) {
      console.error('Failed to fetch shop offers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchShopOffers();
  }, [id]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchShopOffers(), refreshAllData()]);
    setRefreshing(false);
  };

  const filteredOffers = offers.filter(
    (o) =>
      !isOfferExpired(o.expiryDate) &&
      (o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
       o.detail?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const isOfferSaved = (offerId: string) => savedOffers.some((o) => o._id === offerId);
  const scrollBottom = useScrollBottomPadding();

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="light-content" />
      <AppHeader title={displayName} variant="primary" extended />

      <SearchBar
        placeholder={`Search in ${displayName}`}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
      />

      {isLoading ? (
        <View style={styles.centerContainer}>
          <MaterialIcons name="store" size={32} color={AppTheme.primary} />
          <Text style={styles.loadingText}>Loading offers...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
          }>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Offers from {displayName}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{filteredOffers.length}</Text>
            </View>
          </View>

          {filteredOffers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconWrap}>
                <MaterialIcons name="local-offer" size={40} color={AppTheme.primary} />
              </View>
              <Text style={styles.emptyTitle}>No active offers</Text>
              <Text style={styles.emptyText}>This shop hasn't posted any deals yet</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filteredOffers.map((offer) => (
                <CouponCard
                  key={offer._id}
                  offer={offer}
                  variant="grid"
                  isSaved={isOfferSaved(offer._id)}
                  onPress={() =>
                    router.push({
                      pathname: ROUTES.DYNAMIC.OFFER,
                      params: { id: offer._id },
                    } as any)
                  }
                  onSave={() => toggleSaveOffer(offer)}
                />
              ))}
            </View>
          )}

        </ScrollView>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
    letterSpacing: -0.3,
  },
  countBadge: {
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: AppTheme.pillRadius,
  },
  countText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: AppTheme.text,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    textAlign: 'center',
  },
});
