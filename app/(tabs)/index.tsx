import React from 'react';
import { Image } from 'expo-image';
import { Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Skeleton } from '../../components/ui/Skeleton';
import { ROUTES } from '../../constants/routes';

const getCategoryIcon = (category: string): React.ComponentProps<typeof MaterialIcons>['name'] => {
  switch (category.toLowerCase()) {
    case 'fashion': return 'checkroom';
    case 'electronics': return 'devices';
    case 'grocery': return 'local-grocery-store';
    case 'restaurants': return 'restaurant';
    case 'beauty': return 'spa';
    case 'home': return 'weekend';
    case 'automotive': return 'directions-car';
    case 'sports': return 'sports-soccer';
    case 'health': return 'local-hospital';
    case 'education': return 'school';
    default: return 'category';
  }
};

export default function HomeScreen() {
  const { user, toggleSaveOffer, savedOffers, allCoupons, allBusinesses, isLoading, refreshAllData } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  React.useEffect(() => {
    const { BackHandler, Alert } = require('react-native');
    let backPressCount = 0;

    const backAction = () => {
      if (router.canGoBack()) {
        router.back();
        return true;
      }

      if (backPressCount === 0) {
        backPressCount++;
        // Optional: show a toast or alert
        // Alert.alert('Exit App', 'Press back again to exit');
        setTimeout(() => {
          backPressCount = 0;
        }, 2000);
        return true;
      } else {
        BackHandler.exitApp();
        return true;
      }
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  // Get unique categories from all coupons
  const categories = Array.from(new Set(allCoupons.map(o => o.category).filter(Boolean)));

  const isOfferSaved = (id: string) => savedOffers.some(o => o._id === id);

  const handleCategoryPress = (categoryName: string) => {
    router.push({
      pathname: ROUTES.DYNAMIC.CATEGORY,
      params: { category: categoryName },
    } as any);
  };

  const handleOfferPress = (_id: string, title: string, category: string = 'Fashion') => {
    router.push({
      pathname: '/offer/[id]',
      params: { id: _id, category },
    });
  };

  const handleToggleSave = (offer: any) => {
    toggleSaveOffer(offer);
  };

  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Top header */}
      <View style={[styles.header, { paddingTop: Math.max(16, insets.top) }]}>
        <View>
          <Text style={styles.locationLabel}>Location</Text>
          <View style={styles.locationRow}>
            <MaterialIcons name="location-on" size={18} color="#FBBF24" />
            <Text style={styles.locationText}>Ranchi, JH</Text>
            <MaterialIcons name="keyboard-arrow-down" size={18} color="#F9FAFB" />
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Guest'}</Text>
          </View>
          <Pressable
            onPress={() => router.push(ROUTES.TABS.NOTIFICATIONS as any)}
            style={styles.bellWrapper}
          >
            <MaterialIcons name="notifications-none" size={22} color="#F9FAFB" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </Pressable>
          <Pressable onPress={() => router.push(ROUTES.PROFILE.ACCOUNT as any)}>
            <Image
              source={{ uri: user?.avatar || 'https://i.pravatar.cc/150?u=guest' }}
              style={styles.avatar}
            />
          </Pressable>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color="#6B7280" />
        <TextInput
          placeholder="Search shops, categories or offers"
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
        <MaterialIcons name="mic-none" size={20} color="#6B7280" />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#B91C1C" />
        }>

        {isLoading && (
          <>
            {/* Banner Skeleton */}
            <Skeleton width="100%" height={120} borderRadius={18} style={{ marginBottom: 20 }} />

            {/* Categories Skeleton */}
            <View style={styles.sectionHeader}>
              <Skeleton width={100} height={20} />
            </View>
            <View style={styles.categoriesRow}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={styles.categoryItem}>
                  <Skeleton width={60} height={60} borderRadius={30} />
                  <Skeleton width={50} height={12} style={{ marginTop: 8 }} />
                </View>
              ))}
            </View>

            {/* Coupons Skeleton */}
            <Skeleton width={150} height={20} style={{ ...styles.sectionTitleSpacing, marginBottom: 12 }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[1, 2].map((i) => (
                <View key={i} style={[styles.couponCard, { marginRight: 12 }]}>
                  <Skeleton width="100%" height={110} borderRadius={0} />
                  <View style={{ padding: 10 }}>
                    <Skeleton width="80%" height={16} style={{ marginBottom: 8 }} />
                    <Skeleton width="40%" height={14} />
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Shops Skeleton */}
            <Skeleton width={120} height={20} style={{ ...styles.sectionTitleSpacing, marginBottom: 12 }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={[styles.shopItem, { marginRight: 12 }]}>
                  <Skeleton width={100} height={70} borderRadius={10} />
                  <Skeleton width={100} height={12} style={{ marginTop: 8 }} />
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {!isLoading && (
          <>
            {/* Mega deals banner */}
            <Pressable
              style={styles.bannerCard}
              onPress={() => handleCategoryPress('Fashion')}>
              <View style={styles.bannerTextBlock}>
                <Text style={styles.bannerTitle}>Mega Deals</Text>
                <Text style={styles.bannerTitleHighlight}>of the Week!</Text>
                <Text style={styles.bannerSubtitle}>Up to 50% OFF</Text>
              </View>
              <Image
                source={require('@/assets/images/react-logo.png')}
                style={styles.bannerImage}
                contentFit="cover"
              />
            </Pressable>

            {/* Categories row */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <Text
                style={styles.sectionAction}
                onPress={() => router.push(ROUTES.TABS.CATEGORIES)}>
                View all
              </Text>
            </View>
            <View style={styles.categoriesRow}>
              {categories.slice(0, 4).map((label) => (
                <Pressable
                  key={label}
                  style={styles.categoryItem}
                  onPress={() => handleCategoryPress(label)}>
                  <View style={styles.categoryIcon}>
                    <MaterialIcons name={getCategoryIcon(label)} size={28} color="#4B5563" />
                  </View>
                  <Text numberOfLines={1} style={styles.categoryLabel}>{label}</Text>
                </Pressable>
              ))}
              {categories.length === 0 && ['Fashion', 'Electronics', 'Grocery', 'Restaurants'].map((label) => (
                <Pressable
                  key={label}
                  style={styles.categoryItem}
                  onPress={() => handleCategoryPress(label)}>
                  <View style={styles.categoryIcon}>
                    <MaterialIcons name={getCategoryIcon(label)} size={28} color="#4B5563" />
                  </View>
                  <Text style={styles.categoryLabel}>{label}</Text>
                </Pressable>
              ))}
            </View>

            {/* Featured coupons */}
            <Text style={[styles.sectionTitle, styles.sectionTitleSpacing]}>Featured Coupons</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}>
              {allCoupons.map((offer) => (
                <Pressable
                  key={offer._id}
                  style={styles.couponCard}
                  onPress={() => router.push({ pathname: ROUTES.DYNAMIC.OFFER, params: { id: offer._id } } as any)}>
                  <Image
                    source={{ uri: offer.image || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop' }}
                    style={styles.couponImage}
                  />
                  <View style={styles.couponContent}>
                    <View style={styles.couponHeaderRow}>
                      <Text numberOfLines={1} style={styles.couponTitle}>
                        {offer.title}
                      </Text>
                      <Pressable onPress={() => handleToggleSave(offer)}>
                        <MaterialIcons
                          name={isOfferSaved(offer._id) ? "bookmark" : "bookmark-border"}
                          size={20}
                          color={isOfferSaved(offer._id) ? "#2563EB" : "#9CA3AF"}
                        />
                      </Pressable>
                    </View>
                    <Text style={styles.couponOffer}>{offer.discount}</Text>
                    <Text style={styles.couponMeta}>{offer.location || 'Ranchi'}</Text>
                  </View>
                </Pressable>
              ))}
              {allCoupons.length === 0 && (
                <Text style={styles.emptyText}>No coupons available yet</Text>
              )}
            </ScrollView>

            {/* Nearby shops */}
            <Text style={[styles.sectionTitle, styles.sectionTitleSpacing]}>Nearby Shops</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}>
              {allBusinesses.map((biz) => (
                <Pressable
                  key={biz._id}
                  style={styles.shopItem}
                  onPress={() => router.push({ pathname: ROUTES.DYNAMIC.SHOP, params: { id: biz._id, shopName: biz.shopName } } as any)}>
                  <Image
                    source={{ uri: biz.thumbnail || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop' }}
                    style={styles.shopImage}
                  />
                  <View style={styles.shopRatingRow}>
                    <MaterialIcons name="star" size={12} color="#FBBF24" />
                    <Text style={styles.shopRatingText}>4.5</Text>
                  </View>
                  <Text numberOfLines={1} style={styles.shopNameText}>{biz.shopName}</Text>
                </Pressable>
              ))}
              {allBusinesses.length === 0 && (
                <Text style={styles.emptyText}>No shops nearby</Text>
              )}
            </ScrollView>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#B91C1C',
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationLabel: {
    fontSize: 12,
    color: '#F9FAFB',
    opacity: 0.8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F9FAFB',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userInfo: {
    alignItems: 'flex-end',
    marginRight: 4,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  bellWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7F1D1D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 5,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1F2937',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FCD34D',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -18,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: 8,
    fontSize: 14,
    color: '#111827',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  bannerCard: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    overflow: 'hidden',
  },
  bannerTextBlock: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  bannerTitleHighlight: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  bannerSubtitle: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#FBBF24',
  },
  bannerImage: {
    width: 96,
    height: 96,
    borderRadius: 16,
    marginLeft: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
    color: '#EF4444',
  },
  categoriesRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 4,
  },
  categoryItem: {
    alignItems: 'center',
    width: 76,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E5E7EB',
    marginBottom: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  sectionTitleSpacing: {
    marginTop: 20,
    marginBottom: 8,
  },
  horizontalList: {
    paddingVertical: 4,
  },
  couponCard: {
    width: 220,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
  },
  couponImage: {
    height: 110,
    backgroundColor: '#D1D5DB',
  },
  couponContent: {
    padding: 10,
  },
  couponHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  couponTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  couponOffer: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: '#F97316',
  },
  couponMeta: {
    marginTop: 2,
    fontSize: 12,
    color: '#6B7280',
  },
  shopItem: {
    width: 100,
    marginRight: 10,
  },
  shopImage: {
    height: 70,
    width: 100,
    borderRadius: 10,
    backgroundColor: '#D1D5DB',
    marginBottom: 4,
  },
  shopRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  shopRatingText: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '600',
  },
  shopNameText: {
    fontSize: 11,
    color: '#111827',
    fontWeight: '700',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
    marginTop: 10,
  }
});

