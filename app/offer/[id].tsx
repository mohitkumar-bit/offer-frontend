import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { ROUTES } from '../../constants/routes';

export default function OfferDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allCoupons, toggleSaveOffer, savedOffers, allBusinesses } = useAuth();

  const offer = allCoupons.find(o => o._id === id);

  if (!offer) {
    return (
      <View style={styles.container}>
        <AppHeader title="Offer Details" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Offer not found.</Text>
          <AppButton label="Go Back" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const business = allBusinesses.find(b => b._id === offer.businessId);
  const isSaved = savedOffers.some(o => o._id === offer._id);

  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.heroContainer}>
        <Image
          source={{ uri: offer.image || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop' }}
          style={styles.heroImage}
          contentFit="cover"
        />
        <LinearGradientOverlay />

        <Pressable
          style={[styles.backButton, { top: Math.max(20, insets.top + 10) }]}
          onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>

        <Pressable
          style={[styles.saveButton, { top: Math.max(20, insets.top + 10) }]}
          onPress={() => toggleSaveOffer(offer)}>
          <MaterialIcons
            name={isSaved ? "bookmark" : "bookmark-border"}
            size={28}
            color={isSaved ? "#FBBF24" : "#FFFFFF"}
          />
        </Pressable>
      </View>

      <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.contentBody}>
          <View style={styles.headerRow}>
            <View style={styles.titleWrapper}>
              <Text style={styles.title}>{offer.title}</Text>
              <Text style={styles.category}>{offer.category}</Text>
            </View>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{offer.discount}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Offer Description</Text>
          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>{offer.detail}</Text>
          </View>

          <Text style={styles.sectionTitle}>Shop Details</Text>
          <View style={styles.shopInfoCard}>
            <View style={styles.shopIcon}>
              <MaterialIcons name="storefront" size={24} color="#6B7280" />
            </View>
            <View style={styles.shopDetails}>
              <Text style={styles.shopName}>{business?.shopName || 'Local Shop'}</Text>
              <Text style={styles.shopLocation}>{offer.location || 'Ranchi'}</Text>
            </View>
            <Pressable
              style={styles.visitButton}
              onPress={() => {
                if (offer.businessId) {
                  router.push({
                    pathname: ROUTES.DYNAMIC.SHOP,
                    params: { id: offer.businessId, shopName: business?.shopName }
                  } as any);
                }
              }}
            >
              <Text style={styles.visitButtonText}>Visit Store</Text>
            </Pressable>
          </View>

          {offer.expiryDate && (
            <View style={styles.expiryBox}>
              <MaterialIcons name="event" size={20} color="#DC2626" />
              <Text style={styles.expiryText}>
                Expires: {new Date(offer.expiryDate).toLocaleDateString()}
              </Text>
            </View>
          )}

          <View style={[styles.spacer, { height: Math.max(40, insets.bottom + 20) }]} />
        </View>
      </ScrollView>
    </View>
  );
}

// Helper gradient since we can't easily install expo-linear-gradient right now
const LinearGradientOverlay = () => (
  <View style={StyleSheet.absoluteFillObject}>
    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
  },
  heroContainer: {
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentScroll: {
    flex: 1,
    marginTop: -30,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  contentBody: {
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  titleWrapper: {
    flex: 1,
    paddingRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  category: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  discountBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  discountText: {
    color: '#DC2626',
    fontWeight: '800',
    fontSize: 16,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },

  descriptionBox: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
  },

  descriptionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  shopInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  shopIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  shopDetails: {
    flex: 1,
  },
  shopName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  shopLocation: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  visitButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
  },
  visitButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  expiryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
  },
  expiryText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#DC2626',
  },
  spacer: {
    height: 40,
  },
  footerAction: {
    padding: 16,
    paddingBottom: 34,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
});
