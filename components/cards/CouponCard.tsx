import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, cardShadowSoft, Typography } from '@/constants/theme';
import { Coupon } from '@/services/coupon.service';
import { OfferTimer } from '@/components/ui/OfferTimer';
import { isOfferExpired } from '@/utils/offerFilters';
import { getOfferImageUri } from '@/utils/offerImage';

type CouponCardProps = {
  offer: Coupon;
  isSaved?: boolean;
  onPress: () => void;
  onSave?: () => void;
  variant?: 'featured' | 'grid' | 'list';
  style?: ViewStyle;
};

export function CouponCard({
  offer,
  isSaved = false,
  onPress,
  onSave,
  variant = 'featured',
  style,
}: CouponCardProps) {
  if (variant === 'list') {
    return (
      <Pressable style={[styles.listCard, cardShadowSoft, style]} onPress={onPress}>
        <Image source={{ uri: getOfferImageUri(offer.image) }} style={styles.listImage} contentFit="cover" />
        <View style={styles.listAccent} />
        <View style={styles.listBody}>
          <View style={styles.listTopRow}>
            <View style={styles.listTitleBlock}>
              <Text numberOfLines={1} style={styles.listTitle}>{offer.title}</Text>
              <View style={styles.listDiscountRow}>
                <View style={styles.discountChip}>
                  <Text style={styles.discountChipText}>{offer.discount}</Text>
                </View>
                {offer.detail ? (
                  <Text numberOfLines={1} style={styles.listDetail}>{offer.detail}</Text>
                ) : null}
              </View>
              <View style={styles.metaRow}>
                <MaterialIcons name="location-on" size={12} color={AppTheme.textMuted} />
                <Text style={styles.metaText}>{offer.location || 'Ranchi'}</Text>
              </View>
            </View>
            {onSave && (
              <Pressable onPress={onSave} hitSlop={8} style={styles.saveButton}>
                <MaterialIcons
                  name={isSaved ? 'bookmark' : 'bookmark-border'}
                  size={22}
                  color={isSaved ? AppTheme.primary : AppTheme.textMuted}
                />
              </Pressable>
            )}
          </View>
          {isOfferExpired(offer.expiryDate) ? (
            <View style={styles.expiredPill}>
              <MaterialIcons name="event-busy" size={12} color="#DC2626" />
              <Text style={styles.expiredPillText}>Expired</Text>
            </View>
          ) : offer.expiryDate ? (
            <OfferTimer expiryDate={offer.expiryDate} variant="pill" />
          ) : null}
        </View>
      </Pressable>
    );
  }

  if (variant === 'grid') {
    return (
      <Pressable style={[styles.gridCard, cardShadowSoft, style]} onPress={onPress}>
        <View style={styles.gridImageWrap}>
          <Image source={{ uri: getOfferImageUri(offer.image) }} style={styles.gridImage} contentFit="cover" />
          <View style={styles.discountBadge}>
            <Text style={styles.discountBadgeText}>{offer.discount}</Text>
          </View>
          {isOfferExpired(offer.expiryDate) ? (
            <View style={[styles.expiredOverlay, styles.gridTimer]}>
              <MaterialIcons name="event-busy" size={12} color="#FFFFFF" />
              <Text style={styles.expiredOverlayText}>Expired</Text>
            </View>
          ) : offer.expiryDate ? (
            <OfferTimer expiryDate={offer.expiryDate} variant="overlay" compact style={styles.gridTimer} />
          ) : null}
          {onSave && (
            <Pressable onPress={onSave} hitSlop={8} style={styles.gridSaveBtn}>
              <MaterialIcons
                name={isSaved ? 'bookmark' : 'bookmark-border'}
                size={18}
                color={isSaved ? AppTheme.accent : AppTheme.textInverse}
              />
            </Pressable>
          )}
        </View>
        <View style={styles.gridBody}>
          <Text numberOfLines={1} style={styles.gridTitle}>{offer.title}</Text>
          {offer.detail ? (
            <Text numberOfLines={1} style={styles.gridSubtitle}>{offer.detail}</Text>
          ) : null}
          <View style={styles.gridFooter}>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{offer.category}</Text>
            </View>
            <View style={styles.viewCta}>
              <Text style={styles.viewCtaText}>View</Text>
              <MaterialIcons name="arrow-forward" size={12} color={AppTheme.textInverse} />
            </View>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable style={[styles.featuredCard, style]} onPress={onPress}>
      <View style={styles.featuredImageWrap}>
        <Image source={{ uri: getOfferImageUri(offer.image) }} style={styles.featuredImage} contentFit="cover" />
        <View style={styles.discountBadge}>
          <Text style={styles.discountBadgeText}>{offer.discount}</Text>
        </View>
        {isOfferExpired(offer.expiryDate) ? (
          <View style={[styles.expiredOverlay, styles.featuredTimer]}>
            <MaterialIcons name="event-busy" size={12} color="#FFFFFF" />
            <Text style={styles.expiredOverlayText}>Expired</Text>
          </View>
        ) : offer.expiryDate ? (
          <OfferTimer expiryDate={offer.expiryDate} variant="overlay" compact style={styles.featuredTimer} />
        ) : null}
      </View>
      <View style={styles.featuredBody}>
        <View style={styles.featuredHeaderRow}>
          <Text numberOfLines={1} style={styles.featuredTitle}>{offer.title}</Text>
          {onSave && (
            <Pressable onPress={onSave} hitSlop={8}>
              <MaterialIcons
                name={isSaved ? 'bookmark' : 'bookmark-border'}
                size={20}
                color={isSaved ? AppTheme.primary : AppTheme.textMuted}
              />
            </Pressable>
          )}
        </View>
        <View style={styles.featuredMetaRow}>
          {offer.category ? (
            <View style={styles.featuredCategoryChip}>
              <Text style={styles.featuredCategoryText}>{offer.category}</Text>
            </View>
          ) : null}
          <View style={styles.metaRow}>
            <MaterialIcons name="location-on" size={12} color={AppTheme.textMuted} />
            <Text style={styles.metaText}>{offer.location || 'Ranchi'}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    width: 240,
    borderRadius: 16,
    backgroundColor: AppTheme.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  featuredImageWrap: {
    height: 120,
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    backgroundColor: AppTheme.surfaceMuted,
  },
  discountBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: AppTheme.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  discountBadgeText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: AppTheme.primaryDeep,
  },
  featuredTimer: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  featuredCategoryChip: {
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featuredCategoryText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: AppTheme.primary,
  },
  featuredBody: {
    padding: 12,
    gap: 8,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  featuredHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  featuredTitle: {
    flex: 1,
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
    justifyContent: 'flex-end',
  },
  metaText: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
    fontWeight: '500',
  },
  gridCard: {
    width: '48%',
    borderRadius: 16,
    backgroundColor: AppTheme.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  gridImageWrap: {
    height: 100,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: AppTheme.surfaceMuted,
  },
  gridSaveBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridTimer: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
  gridBody: {
    padding: 10,
  },
  gridTitle: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.text,
  },
  gridSubtitle: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
    marginTop: 2,
  },
  gridFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  categoryChip: {
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryChipText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: AppTheme.primary,
  },
  viewCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: AppTheme.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: AppTheme.pillRadius,
  },
  viewCtaText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.textInverse,
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: AppTheme.surface,
    borderRadius: 18,
    overflow: 'hidden',
  },
  listImage: {
    width: 90,
    height: '100%',
    minHeight: 100,
    backgroundColor: AppTheme.surfaceMuted,
  },
  listAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: AppTheme.primary,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  listBody: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  listTopRow: {
    flexDirection: 'row',
    gap: 8,
  },
  listTitleBlock: {
    flex: 1,
  },
  listTitle: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  listDiscountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  discountChip: {
    backgroundColor: AppTheme.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountChipText: {
    fontSize: Typography.xs,
    fontWeight: '800',
    color: '#B45309',
  },
  listDetail: {
    flex: 1,
    fontSize: Typography.xs,
    color: AppTheme.textSecondary,
  },
  saveButton: {
    padding: 2,
  },
  expiredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  expiredPillText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: '#DC2626',
  },
  expiredOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  expiredOverlayText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
