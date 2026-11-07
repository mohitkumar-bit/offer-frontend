import React from 'react';
import { Image } from 'expo-image';
import { Keyboard, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Skeleton } from '../../components/ui/Skeleton';
import { CouponCard } from '../../components/cards/CouponCard';
import { ShopCard } from '../../components/cards/ShopCard';
import { ROUTES } from '../../constants/routes';
import { AppTheme, categoryColors, Typography } from '@/constants/theme';
import { AppGradient } from '@/components/ui/AppGradient';
import { HomeBannerSlider } from '@/components/home/HomeBannerSlider';
import { HomeSearchPanel } from '@/components/home/HomeSearchPanel';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { filterOffers } from '@/utils/offerFilters';
import { getDefaultRecommendations, getSearchSuggestions, SearchSuggestion } from '@/utils/searchRecommendations';
import { resolveCategoryIcon } from '@/utils/categoryIcon';
import { DEFAULT_LOCATION } from '@/constants/locations';
import { getSelectedLocation } from '@/utils/locationStorage';

export default function HomeScreen() {
  const { user, toggleSaveOffer, savedOffers, allCoupons, featuredCoupons, allBusinesses, shopCategories, homeBanner, isLoading, refreshAllData } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isSearchFocused, setIsSearchFocused] = React.useState(false);
  const searchBlurTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const scrollBottom = useScrollBottomPadding(28, true);
  const firstName = user?.name?.split(' ')[0] || 'Guest';
  const [selectedLocationLabel, setSelectedLocationLabel] = React.useState(DEFAULT_LOCATION.label);

  useFocusEffect(
    React.useCallback(() => {
      getSelectedLocation().then((location) => {
        setSelectedLocationLabel(location.label);
      });
    }, [])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const categories = Array.from(new Set(allCoupons.map(o => o.category).filter(Boolean)));
  const homeCategories = React.useMemo(() => {
    if (shopCategories.length > 0) {
      return shopCategories.slice(0, 6);
    }

    return categories.slice(0, 6).map((name) => ({ _id: name, name, icon: undefined }));
  }, [shopCategories, categories]);
  const isOfferSaved = (id: string) => savedOffers.some(o => o._id === id);
  const showSearchPanel = isSearchFocused || searchQuery.trim().length > 0;
  const locationLabel =
    user?.city && user?.state ? `${user.city}, ${user.state}` : selectedLocationLabel;
  const trimmedQuery = searchQuery.trim();

  const searchResults = React.useMemo(
    () => (trimmedQuery ? filterOffers(allCoupons, { search: trimmedQuery }) : []),
    [allCoupons, trimmedQuery]
  );

  const searchSuggestions = React.useMemo(
    () =>
      trimmedQuery
        ? getSearchSuggestions(trimmedQuery, allCoupons, allBusinesses, categories)
        : getDefaultRecommendations(allCoupons, allBusinesses, categories),
    [trimmedQuery, allCoupons, allBusinesses, categories]
  );

  const handleSearchFocus = () => {
    if (searchBlurTimer.current) {
      clearTimeout(searchBlurTimer.current);
    }
    setIsSearchFocused(true);
  };

  const handleSearchBlur = () => {
    searchBlurTimer.current = setTimeout(() => setIsSearchFocused(false), 180);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearchFocused(false);
    Keyboard.dismiss();
  };

  const openOffersWithSearch = (query: string) => {
    Keyboard.dismiss();
    setIsSearchFocused(false);
    router.push({ pathname: ROUTES.TABS.OFFERS as any, params: { q: query } });
  };

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    Keyboard.dismiss();
    setIsSearchFocused(false);

    if (suggestion.type === 'category') {
      router.push({ pathname: ROUTES.DYNAMIC.CATEGORY, params: { category: suggestion.value } } as any);
      return;
    }

    if (suggestion.type === 'offer') {
      router.push({ pathname: ROUTES.DYNAMIC.OFFER, params: { id: suggestion.id } } as any);
      return;
    }

    if (suggestion.type === 'shop') {
      router.push({ pathname: ROUTES.DYNAMIC.SHOP, params: { id: suggestion.id, shopName: suggestion.label } } as any);
      return;
    }

    openOffersWithSearch(suggestion.value);
  };

  const handleCategoryPress = (categoryName: string) => {
    router.push({ pathname: ROUTES.DYNAMIC.CATEGORY, params: { category: categoryName } } as any);
  };

  React.useEffect(() => {
    const { BackHandler } = require('react-native');
    let backPressCount = 0;

    const backAction = () => {
      if (showSearchPanel) {
        clearSearch();
        return true;
      }
      if (router.canGoBack()) {
        router.back();
        return true;
      }
      if (backPressCount === 0) {
        backPressCount++;
        setTimeout(() => { backPressCount = 0; }, 2000);
        return true;
      }
      BackHandler.exitApp();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [showSearchPanel, router]);

  return (
    <SafeScreen style={styles.container} withTabBar>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: Math.max(16, insets.top) }]}>
        <AppGradient variant="header" />
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hey, {firstName} 👋</Text>
            <View style={styles.locationRow}>
              <Pressable
                style={styles.locationPill}
                onPress={() => router.push(ROUTES.SELECT_LOCATION as any)}>
                <MaterialIcons name="location-on" size={16} color={AppTheme.accent} />
                <Text style={styles.locationText}>{locationLabel}</Text>
                <MaterialIcons name="keyboard-arrow-down" size={16} color="rgba(255,255,255,0.7)" />
              </Pressable>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => router.push(ROUTES.TABS.NOTIFICATIONS as any)}
              style={styles.iconButton}>
              <MaterialIcons name="notifications-none" size={22} color={AppTheme.textInverse} />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </Pressable>
            <Pressable onPress={() => router.push(ROUTES.PROFILE.ACCOUNT as any)}>
              <Image
                key={user?.avatar}
                source={{ uri: user?.avatar || 'https://i.pravatar.cc/150?u=guest' }}
                style={styles.avatar}
                cachePolicy="none"
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={20} color={AppTheme.textMuted} />
          <TextInput
            placeholder="Search shops, categories or offers"
            placeholderTextColor={AppTheme.textMuted}
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
            returnKeyType="search"
            onSubmitEditing={() => {
              if (trimmedQuery) {
                openOffersWithSearch(trimmedQuery);
              }
            }}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={clearSearch} hitSlop={8} style={styles.clearButton}>
              <MaterialIcons name="close" size={18} color={AppTheme.textMuted} />
            </Pressable>
          ) : (
            <View style={styles.micButton}>
              <MaterialIcons name="mic" size={18} color={AppTheme.primary} />
            </View>
          )}
        </View>
        </View>
      </View>

      <View style={styles.body}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!showSearchPanel}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
        }>
        {isLoading && (
          <>
            <Skeleton width="100%" height={130} borderRadius={AppTheme.cardRadius} style={{ marginBottom: 20 }} />
            <View style={styles.sectionHeader}>
              <Skeleton width={100} height={20} />
            </View>
            <View style={styles.categoriesRow}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={styles.categoryItem}>
                  <Skeleton width={64} height={64} borderRadius={20} />
                  <Skeleton width={50} height={12} style={{ marginTop: 8 }} />
                </View>
              ))}
            </View>
          </>
        )}

        {!isLoading && trimmedQuery ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Search Results</Text>
              <Pressable onPress={() => openOffersWithSearch(trimmedQuery)}>
                <Text style={styles.sectionAction}>View all</Text>
              </Pressable>
            </View>
            {searchResults.length === 0 ? (
              <View style={styles.emptySearch}>
                <MaterialIcons name="search-off" size={36} color={AppTheme.primary} />
                <Text style={styles.emptySearchTitle}>No results for "{trimmedQuery}"</Text>
                <Text style={styles.emptyText}>Try another shop, category or offer name</Text>
              </View>
            ) : (
              <View style={styles.searchGrid}>
                {searchResults.slice(0, 8).map((offer) => (
                  <CouponCard
                    key={offer._id}
                    offer={offer}
                    variant="grid"
                    isSaved={isOfferSaved(offer._id)}
                    onPress={() =>
                      router.push({ pathname: ROUTES.DYNAMIC.OFFER, params: { id: offer._id } } as any)
                    }
                    onSave={() => toggleSaveOffer(offer)}
                    style={styles.searchGridItem}
                  />
                ))}
              </View>
            )}
          </>
        ) : null}

        {!isLoading && !trimmedQuery && (
          <>
            <HomeBannerSlider
              banner={homeBanner}
              onPress={() => handleCategoryPress(homeBanner.linkCategory || 'Fashion')}
              style={{ marginBottom: 0 }}
            />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <Pressable onPress={() => router.push(ROUTES.TABS.CATEGORIES)}>
                <Text style={styles.sectionAction}>View all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesRow}>
              {(homeCategories.length > 0 ? homeCategories : [{ _id: 'fashion', name: 'Fashion' }, { _id: 'electronics', name: 'Electronics' }, { _id: 'grocery', name: 'Grocery' }, { _id: 'restaurants', name: 'Restaurants' }]).map((category, index) => {
                const color = categoryColors[index % categoryColors.length];
                const iconName = resolveCategoryIcon(category.name, category.icon) as React.ComponentProps<typeof MaterialIcons>['name'];
                return (
                  <Pressable key={category._id || category.name} style={styles.categoryItem} onPress={() => handleCategoryPress(category.name)}>
                    <View style={[styles.categoryIcon, { backgroundColor: color.bg }]}>
                      <MaterialIcons name={iconName} size={26} color={color.icon} />
                    </View>
                    <Text numberOfLines={1} style={styles.categoryLabel}>{category.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Coupons</Text>
              <Pressable onPress={() => router.push(ROUTES.TABS.OFFERS as any)}>
                <Text style={styles.sectionAction}>View all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {featuredCoupons.map((offer) => (
                <CouponCard
                  key={offer._id}
                  offer={offer}
                  variant="featured"
                  isSaved={isOfferSaved(offer._id)}
                  onPress={() => router.push({ pathname: ROUTES.DYNAMIC.OFFER, params: { id: offer._id } } as any)}
                  onSave={() => toggleSaveOffer(offer)}
                />
              ))}
              {featuredCoupons.length === 0 && (
                <Text style={styles.emptyText}>
                  {user?.state
                    ? `No featured offers in ${locationLabel}`
                    : 'No featured coupons yet'}
                </Text>
              )}
            </ScrollView>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Nearby Shops</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {allBusinesses.map((biz) => (
                <ShopCard
                  key={biz._id}
                  shopName={biz.shopName}
                  thumbnail={biz.thumbnail}
                  onPress={() => router.push({ pathname: ROUTES.DYNAMIC.SHOP, params: { id: biz._id, shopName: biz.shopName } } as any)}
                />
              ))}
              {allBusinesses.length === 0 && (
                <Text style={styles.emptyText}>
                  {user?.state
                    ? `No shops in ${locationLabel}`
                    : 'No shops nearby'}
                </Text>
              )}
            </ScrollView>
          </>
        )}
      </ScrollView>

      {showSearchPanel && !isLoading ? (
        <>
          <Pressable style={styles.searchBackdrop} onPress={clearSearch} />
          <View style={styles.searchOverlay} pointerEvents="box-none">
            <HomeSearchPanel
              query={searchQuery}
              suggestions={searchSuggestions}
              resultCount={searchResults.length}
              onSelect={handleSuggestionSelect}
              onSeeAll={() => openOffersWithSearch(trimmedQuery)}
            />
          </View>
        </>
      ) : null}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    zIndex: 40,
  },
  body: {
    flex: 1,
    position: 'relative',
  },
  searchBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.38)',
    zIndex: 20,
  },
  searchOverlay: {
    position: 'absolute',
    top: -14,
    left: 20,
    right: 20,
    zIndex: 30,
  },
  headerContent: {
    zIndex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    color: AppTheme.textInverse,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: AppTheme.pillRadius,
  },
  locationText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.textInverse,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: AppTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: AppTheme.primaryDeep,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  searchInput: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: Typography.sm,
    color: AppTheme.text,
  },
  micButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  categoriesRow: {
    gap: 14,
    paddingRight: 4,
  },
  categoryItem: {
    alignItems: 'center',
    width: 72,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  categoryLabel: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: AppTheme.textSecondary,
    textAlign: 'center',
  },
  horizontalList: {
    paddingVertical: 4,
    gap: 14,
  },
  emptyText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    fontStyle: 'italic',
    marginTop: 10,
  },
  emptySearch: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptySearchTitle: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
    marginTop: 8,
  },
  searchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  searchGridItem: {
    width: '47%',
  },
});
