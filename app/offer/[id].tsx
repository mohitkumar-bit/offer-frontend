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
import { SafeScreen } from '@/components/ui/SafeScreen';
import { useAuth } from '../../context/AuthContext';
import { AppButton } from '../../components/ui/AppButton';
import { OfferTimer } from '@/components/ui/OfferTimer';
import { ROUTES } from '../../constants/routes';
import { getOfferImageUri } from '@/utils/offerImage';
import { AppTheme, Typography } from '@/constants/theme';
import { isOfferExpired } from '@/utils/offerFilters';

export default function OfferDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allCoupons, toggleSaveOffer, savedOffers, allBusinesses } = useAuth();

  const offer = allCoupons.find((o) => o._id === id);

  if (!offer) {
    return (
      <SafeScreen style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Offer not found.</Text>
          <AppButton label="Go Back" onPress={() => router.back()} />
        </View>
      </SafeScreen>
    );
  }

  const business = allBusinesses.find((b) => b._id === offer.businessId);
  const isSaved = savedOffers.some((o) => o._id === offer._id);
  const insets = useSafeAreaInsets();

  const expiryLabel = offer.expiryDate
    ? new Date(offer.expiryDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const handleVisitShop = () => {
    if (offer.businessId) {
      router.push({
        pathname: ROUTES.DYNAMIC.SHOP,
        params: { id: offer.businessId, shopName: business?.shopName },
      } as any);
    }
  };

  return (
    <SafeScreen style={styles.container} edges={['left', 'right']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: getOfferImageUri(offer.image) }}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View style={styles.heroFade} />

          <View style={[styles.heroActions, { top: Math.max(16, insets.top + 8) }]}>
            <Pressable style={styles.floatingBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={22} color={AppTheme.textInverse} />
            </Pressable>

            <Pressable style={styles.floatingBtn} onPress={() => toggleSaveOffer(offer)}>
              <MaterialIcons
                name={isSaved ? 'bookmark' : 'bookmark-border'}
                size={22}
                color={isSaved ? AppTheme.accent : AppTheme.textInverse}
              />
            </Pressable>
          </View>

          <View style={styles.heroTag}>
            <MaterialIcons name="local-offer" size={14} color={AppTheme.accent} />
            <Text style={styles.heroTagText}>EXCLUSIVE OFFER</Text>
          </View>
        </View>

        <View style={styles.offerSheet}>
          <View style={styles.offerHeader}>
            <View style={styles.discountBlock}>
              <Text style={styles.discountValue}>{offer.discount}</Text>
              <Text style={styles.discountLabel}>OFF</Text>
            </View>
            <View style={styles.offerHeaderText}>
              <Text style={styles.title}>{offer.title}</Text>
              <View style={styles.metaRow}>
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{offer.category}</Text>
                </View>
                <View style={styles.metaDot} />
                <MaterialIcons name="location-on" size={14} color={AppTheme.textMuted} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {offer.location || 'Ranchi'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.ticketDivider}>
            <View style={styles.ticketNotchLeft} />
            <View style={styles.ticketDash} />
            <View style={styles.ticketNotchRight} />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <MaterialIcons name="info-outline" size={18} color={AppTheme.primary} />
              <Text style={styles.sectionTitle}>Deal details</Text>
            </View>
            <Text style={styles.descriptionText}>
              {offer.detail || 'Enjoy this exclusive discount at participating stores. Show this offer when you visit.'}
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <MaterialIcons name="storefront" size={18} color={AppTheme.primary} />
              <Text style={styles.sectionTitle}>Available at</Text>
            </View>
            <Pressable style={styles.shopCard} onPress={handleVisitShop}>
              <View style={styles.shopIcon}>
                <MaterialIcons name="store" size={22} color={AppTheme.primary} />
              </View>
              <View style={styles.shopDetails}>
                <Text style={styles.shopName}>{business?.shopName || 'Local Shop'}</Text>
                <Text style={styles.shopLocation}>{offer.location || 'Ranchi'}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={AppTheme.textMuted} />
            </Pressable>
          </View>

          {isOfferExpired(offer.expiryDate) ? (
            <View style={styles.expiredBanner}>
              <View style={styles.expiredIconWrap}>
                <MaterialIcons name="event-busy" size={20} color="#DC2626" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.expiredBannerTitle}>This offer has expired</Text>
                <Text style={styles.expiredBannerSubtitle}>
                  This promotion ended on {expiryLabel}. It can no longer be redeemed.
                </Text>
              </View>
            </View>
          ) : offer.expiryDate ? (
            <View style={styles.expiryBanner}>
              <View style={styles.expiryIconWrap}>
                <MaterialIcons name="schedule" size={18} color="#D97706" />
              </View>
              <View>
                <Text style={styles.expiryLabel}>Limited time</Text>
                <OfferTimer expiryDate={offer.expiryDate} variant="inline" />
                <Text style={styles.expiryText}>
                  Valid until {expiryLabel}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.howToUse}>
            <Text style={styles.howToTitle}>How to redeem</Text>
            {['Visit the shop listed above', 'Show this offer at checkout', 'Enjoy your discount'].map((step, i) => (
              <View key={step} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(16, insets.bottom) }]}>
        <AppButton
          label="Visit Store"
          onPress={handleVisitShop}
          size="large"
          style={styles.ctaButton}
        />
      </View>
    </SafeScreen>
  );
}

const NOTCH = 14;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  scroll: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: Typography.md,
    color: AppTheme.textMuted,
    marginBottom: 20,
  },
  heroContainer: {
    height: 260,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  heroActions: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  floatingBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTag: {
    position: 'absolute',
    bottom: 36,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: AppTheme.pillRadius,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  heroTagText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: AppTheme.textInverse,
    letterSpacing: 0.8,
  },
  offerSheet: {
    marginTop: -28,
    backgroundColor: AppTheme.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: AppTheme.borderLight,
  },
  offerHeader: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  discountBlock: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: AppTheme.accentLight,
    borderWidth: 2,
    borderColor: AppTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountValue: {
    fontSize: Typography.xl,
    fontWeight: '800',
    color: '#B45309',
    lineHeight: 22,
  },
  discountLabel: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 1,
  },
  offerHeaderText: {
    flex: 1,
    paddingTop: 4,
  },
  title: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    color: AppTheme.text,
    letterSpacing: -0.4,
    marginBottom: 10,
    textTransform: 'capitalize',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaPill: {
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: AppTheme.pillRadius,
  },
  metaPillText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: AppTheme.textMuted,
  },
  locationText: {
    flex: 1,
    fontSize: Typography.sm,
    color: AppTheme.textSecondary,
    fontWeight: '500',
  },
  ticketDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
    marginHorizontal: -20,
  },
  ticketNotchLeft: {
    width: NOTCH,
    height: NOTCH,
    borderRadius: NOTCH / 2,
    backgroundColor: AppTheme.background,
    marginLeft: -NOTCH / 2,
  },
  ticketDash: {
    flex: 1,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  ticketNotchRight: {
    width: NOTCH,
    height: NOTCH,
    borderRadius: NOTCH / 2,
    backgroundColor: AppTheme.background,
    marginRight: -NOTCH / 2,
  },
  section: {
    marginBottom: 22,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: '800',
    color: AppTheme.text,
    letterSpacing: -0.2,
  },
  descriptionText: {
    fontSize: Typography.md,
    color: AppTheme.textSecondary,
    lineHeight: 24,
  },
  shopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.background,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  shopIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shopDetails: {
    flex: 1,
  },
  shopName: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  shopLocation: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
    marginTop: 2,
  },
  expiryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 22,
  },
  expiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 22,
  },
  expiredIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expiredBannerTitle: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: '#DC2626',
  },
  expiredBannerSubtitle: {
    fontSize: Typography.xs,
    color: '#991B1B',
    marginTop: 2,
    lineHeight: 16,
  },
  expiryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: AppTheme.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expiryLabel: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: '#D97706',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  expiryText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.text,
    marginTop: 2,
  },
  howToUse: {
    backgroundColor: AppTheme.background,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: AppTheme.borderLight,
    marginBottom: 8,
  },
  howToTitle: {
    fontSize: Typography.sm,
    fontWeight: '800',
    color: AppTheme.text,
    marginBottom: 14,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: AppTheme.primary,
  },
  stepText: {
    flex: 1,
    fontSize: Typography.sm,
    color: AppTheme.textSecondary,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: AppTheme.surface,
    borderTopWidth: 1,
    borderTopColor: AppTheme.borderLight,
  },
  ctaButton: {
    width: '100%',
    borderRadius: 14,
  },
});
