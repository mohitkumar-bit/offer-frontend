import React from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ROUTES } from '@/constants/routes';
import { AppHeader } from '@/components/ui/AppHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { CouponCard } from '@/components/cards/CouponCard';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { useAuth } from '@/context/AuthContext';
import { AppTheme, Typography } from '@/constants/theme';
import { filterOffers, OfferSort } from '@/utils/offerFilters';

export default function OffersScreen() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { toggleSaveOffer, savedOffers, allCoupons, refreshAllData } = useAuth();
  const scrollBottom = useScrollBottomPadding(28, true);

  const [searchQuery, setSearchQuery] = React.useState(typeof q === 'string' ? q : '');
  const [selectedCategory, setSelectedCategory] = React.useState('');
  const [sortBy, setSortBy] = React.useState<OfferSort>('newest');
  const [refreshing, setRefreshing] = React.useState(false);

  React.useEffect(() => {
    if (typeof q === 'string') {
      setSearchQuery(q);
    }
  }, [q]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const filteredOffers = React.useMemo(
    () =>
      filterOffers(allCoupons, {
        search: searchQuery,
        category: selectedCategory || undefined,
        sort: sortBy,
      }),
    [allCoupons, searchQuery, selectedCategory, sortBy]
  );

  const isOfferSaved = (id: string) => savedOffers.some((offer) => offer._id === id);

  const categoryOptions = React.useMemo(
    () => Array.from(new Set(allCoupons.map((offer) => offer.category).filter(Boolean))).sort(),
    [allCoupons]
  );

  return (
    <SafeScreen style={styles.container} withHeader withTabBar>
      <StatusBar barStyle="light-content" />
      <AppHeader title="All Offers" variant="primary" extended />

      <SearchBar
        placeholder="Search offers, shops or categories"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        showMic={false}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}>
        <Pressable
          style={[styles.filterChip, !selectedCategory && styles.filterChipActive]}
          onPress={() => setSelectedCategory('')}>
          <Text style={[styles.filterChipText, !selectedCategory && styles.filterChipTextActive]}>All</Text>
        </Pressable>
        {categoryOptions.map((category) => (
          <Pressable
            key={category}
            style={[styles.filterChip, selectedCategory === category && styles.filterChipActive]}
            onPress={() => setSelectedCategory(category)}>
            <Text
              style={[styles.filterChipText, selectedCategory === category && styles.filterChipTextActive]}>
              {category}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={styles.resultText}>
          {filteredOffers.length} offer{filteredOffers.length === 1 ? '' : 's'}
        </Text>
        <View style={styles.sortButtons}>
          <Pressable
            style={[styles.sortChip, sortBy === 'newest' && styles.sortChipActive]}
            onPress={() => setSortBy('newest')}>
            <Text style={[styles.sortChipText, sortBy === 'newest' && styles.sortChipTextActive]}>Newest</Text>
          </Pressable>
          <Pressable
            style={[styles.sortChip, sortBy === 'discount' && styles.sortChipActive]}
            onPress={() => setSortBy('discount')}>
            <Text style={[styles.sortChipText, sortBy === 'discount' && styles.sortChipTextActive]}>
              Top Discount
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
        }>
        {filteredOffers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <MaterialIcons name="local-offer" size={40} color={AppTheme.primary} />
            </View>
            <Text style={styles.emptyTitle}>No offers found</Text>
            <Text style={styles.emptyText}>Try changing your search or filter</Text>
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
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  filterScroll: {
    maxHeight: 52,
    marginTop: 8,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  filterChipActive: {
    backgroundColor: AppTheme.primary,
    borderColor: AppTheme.primary,
  },
  filterChipText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.textSecondary,
  },
  filterChipTextActive: {
    color: AppTheme.textInverse,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  resultText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.textSecondary,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: AppTheme.surfaceMuted,
  },
  sortChipActive: {
    backgroundColor: AppTheme.primarySoft,
  },
  sortChipText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.textMuted,
  },
  sortChipTextActive: {
    color: AppTheme.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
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
