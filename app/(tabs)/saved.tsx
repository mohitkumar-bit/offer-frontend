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
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Coupon } from '../../services/coupon.service';
import { ROUTES } from '../../constants/routes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SavedScreen() {
  const router = useRouter();
  const { savedOffers, toggleSaveOffer, refreshAllData } = useAuth();
  const insets = useSafeAreaInsets();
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
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(12, insets.top) }]}>
        <Text style={styles.backText} onPress={() => router.back()}>{'<Back'}</Text>
        <Text style={styles.headerTitle}>Saved Offers</Text>
        <View style={styles.headerAvatar} />
      </View>

      <View style={styles.dateRow}>
        <Text style={styles.dateText}>
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#B91C1C" />
        }>
        {savedOffers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="bookmark-border" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No saved offers yet</Text>
          </View>
        ) : (
          savedOffers.map((offer) => (
            <Pressable
              key={offer._id}
              style={styles.card}
              onPress={() => handleOfferPress(offer)}>
              <View style={styles.cardImage} />

              <View style={styles.cardBody}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardTitleBlock}>
                    <Text numberOfLines={1} style={styles.cardTitle}>
                      {offer.title}
                    </Text>
                    <Text style={styles.cardOffer}>
                      {offer.discount}{' '}
                      <Text style={styles.cardOfferDetail}>on {offer.detail?.replace('on ', '')}</Text>
                    </Text>
                    <Text style={styles.cardLocation}>
                      {offer.location}{' '}
                      <Text style={styles.cardStars}>★★★</Text>
                    </Text>
                  </View>
                  <Pressable onPress={() => toggleSaveOffer(offer)}>
                    <MaterialIcons name="bookmark" size={24} color="#2563EB" />
                  </Pressable>
                </View>

                <View style={styles.cardFooterRow}>
                  <View style={styles.reminderRow}>
                    <MaterialIcons
                      name="notifications-active"
                      size={16}
                      color="#9CA3AF"
                    />
                    <Text style={styles.reminderText}>Reminder On</Text>
                  </View>

                  <View style={styles.datePill}>
                    <Text style={styles.datePillTop}>May 15</Text>
                    <Text style={styles.datePillBottom}>Ends May 15</Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))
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
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backText: {
    fontSize: 14,
    color: '#F9FAFB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  headerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FCD34D',
  },
  dateRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  dateText: {
    fontSize: 13,
    color: '#6B7280',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    rowGap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
  },
  cardImage: {
    width: 82,
    height: 82,
    borderRadius: 12,
    backgroundColor: '#D1D5DB',
    marginRight: 10,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardTitleBlock: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  cardOffer: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  cardOfferDetail: {
    fontWeight: '500',
    color: '#4B5563',
  },
  cardLocation: {
    marginTop: 2,
    fontSize: 12,
    color: '#6B7280',
  },
  cardStars: {
    color: '#F59E0B',
  },
  cardFooterRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reminderText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  datePill: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#DC2626',
  },
  datePillTop: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  datePillBottom: {
    fontSize: 10,
    color: '#FEE2E2',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '600',
  },
});


