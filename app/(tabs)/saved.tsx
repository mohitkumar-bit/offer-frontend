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
import { useAuth } from '../../context/AuthContext';
import { Coupon } from '../../services/coupon.service';
import { ROUTES } from '../../constants/routes';
import { AppHeader } from '../../components/ui/AppHeader';
import { CouponCard } from '../../components/cards/CouponCard';
import { AppTheme, Typography } from '@/constants/theme';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';

export default function SavedScreen() {
  const router = useRouter();
  const { savedOffers, toggleSaveOffer, refreshAllData } = useAuth();
  const scrollBottom = useScrollBottomPadding(28, true);
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const handleOfferPress = (offer: Coupon) => {
    router.push({
      pathname: ROUTES.DYNAMIC.OFFER,
      params: { id: offer._id, category: offer.category || 'Fashion' },
    } as any);
  };

  return (
    <SafeScreen style={styles.container} withHeader withTabBar>
      <StatusBar barStyle="light-content" />
      <AppHeader title="Saved Offers" variant="primary" />

      <View style={styles.statsRow}>
        <View style={styles.statChip}>
          <MaterialIcons name="bookmark" size={16} color={AppTheme.primary} />
          <Text style={styles.statText}>{savedOffers.length} saved</Text>
        </View>
        <Text style={styles.dateText}>
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
        }>
        {savedOffers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <MaterialIcons name="bookmark-border" size={48} color={AppTheme.primary} />
            </View>
            <Text style={styles.emptyTitle}>No saved offers yet</Text>
            <Text style={styles.emptyText}>Bookmark deals you love and find them here</Text>
          </View>
        ) : (
          savedOffers.map((offer) => (
            <CouponCard
              key={offer._id}
              offer={offer}
              variant="list"
              isSaved
              onPress={() => handleOfferPress(offer)}
              onSave={() => toggleSaveOffer(offer)}
              style={styles.cardSpacing}
            />
          ))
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: AppTheme.pillRadius,
  },
  statText: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  dateText: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 12,
  },
  cardSpacing: {
    marginBottom: 0,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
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
    lineHeight: 20,
  },
});
