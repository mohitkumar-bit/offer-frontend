import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ROUTES } from '../../constants/routes';
import { AppHeader } from '../../components/ui/AppHeader';
import { SearchBar } from '../../components/ui/SearchBar';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { useAuth } from '../../context/AuthContext';
import { AppTheme, Typography } from '@/constants/theme';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';

export default function CategoriesScreen() {
  const router = useRouter();
  const { allCoupons, shopCategories, refreshAllData } = useAuth();
  const scrollBottom = useScrollBottomPadding(28, true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const categoryData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    allCoupons.forEach((coupon) => {
      if (coupon.category) {
        counts[coupon.category] = (counts[coupon.category] || 0) + 1;
      }
    });

    if (shopCategories.length > 0) {
      return shopCategories.map((category) => ({
        name: category.name,
        icon: category.icon,
        count: counts[category.name] || 0,
      }));
    }

    return Object.entries(counts).map(([name, count]) => ({ name, count, icon: undefined }));
  }, [allCoupons, shopCategories]);

  const filteredCategories = categoryData.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeScreen style={styles.container} withHeader withTabBar>
      <StatusBar barStyle="light-content" />
      <AppHeader title="Categories" variant="primary" extended />

      <SearchBar
        placeholder="Search categories or offers"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
        }>
        <Text style={styles.sectionTitle}>
          {searchQuery.length > 0 ? `Results for "${searchQuery}"` : 'Browse by category'}
        </Text>

        {filteredCategories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <MaterialIcons name="search-off" size={40} color={AppTheme.primary} />
            </View>
            <Text style={styles.emptyText}>No categories found matching "{searchQuery}"</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filteredCategories.map(({ name, count, icon }, index) => (
              <CategoryCard
                key={name}
                name={name}
                count={count}
                icon={icon}
                index={index}
                onPress={() =>
                  router.push({
                    pathname: ROUTES.DYNAMIC.CATEGORY,
                    params: { category: name },
                  } as any)
                }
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
    marginBottom: 14,
    marginTop: 4,
    letterSpacing: -0.3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
  emptyText: {
    fontSize: Typography.md,
    color: AppTheme.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
