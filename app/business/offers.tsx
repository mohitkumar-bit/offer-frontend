import React from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { AppTheme, Typography } from '@/constants/theme';
import { ROUTES } from '../../constants/routes';
import { isOfferExpired } from '@/utils/offerFilters';

import couponService, { Coupon } from '../../services/coupon.service';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { useAuth } from '../../context/AuthContext';

export default function BusinessOffersScreen() {
    const router = useRouter();
    const { businesses, refreshAllData } = useAuth();
    const [offers, setOffers] = React.useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [refreshing, setRefreshing] = React.useState(false);
    const [deletingId, setDeletingId] = React.useState<string | null>(null);
    const scrollBottom = useScrollBottomPadding();

    const business = businesses[0];
    const isApproved = business?.status === 'Approved';

    const fetchCoupons = React.useCallback(async () => {
        if (!business?._id) return;
        try {
            const data = await couponService.getBusinessCoupons(business._id);
            setOffers(data);
        } catch (error) {
            console.error('Failed to fetch coupons:', error);
        } finally {
            setIsLoading(false);
        }
    }, [business?._id]);

    useFocusEffect(
        React.useCallback(() => {
            fetchCoupons();
        }, [fetchCoupons])
    );

    const handleRefresh = async () => {
        setRefreshing(true);
        await Promise.all([
            fetchCoupons(),
            refreshAllData()
        ]);
        setRefreshing(false);
    };

    const handleEditOffer = (item: Coupon) => {
        router.push({
            pathname: ROUTES.BUSINESS.ADD_OFFER,
            params: {
                id: business?._id,
                offerId: item._id,
                title: item.title,
                discount: item.discount,
                detail: item.detail || '',
                category: item.category || '',
                expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString() : '',
                image: typeof item.image === 'string' ? item.image : '',
            },
        } as any);
    };

    const handleDeleteOffer = (item: Coupon) => {
        Alert.alert(
            'Delete Offer',
            `Are you sure you want to delete "${item.title}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setDeletingId(item._id);
                        try {
                            await couponService.deleteCoupon(item._id);
                            setOffers((prev) => prev.filter((o) => o._id !== item._id));
                            await refreshAllData();
                            Alert.alert('Success', 'Offer deleted successfully');
                        } catch (error: any) {
                            console.error('Failed to delete coupon:', error);
                            Alert.alert(
                                'Error',
                                error.response?.data?.message || error.message || 'Failed to delete offer'
                            );
                        } finally {
                            setDeletingId(null);
                        }
                    },
                },
            ]
        );
    };

    const getOfferStatusLabel = (item: Coupon) => {
        if (item.status === 'Pending') return 'Pending approval';
        if (item.status === 'Rejected') return 'Rejected';
        if (isOfferExpired(item.expiryDate)) return 'Expired';
        if (item.status === 'Approved' && item.isActive) return 'Live';
        return item.isActive ? 'Active' : 'Inactive';
    };

    const getOfferStatusStyle = (item: Coupon) => {
        if (item.status === 'Pending') return styles.pendingBadge;
        if (item.status === 'Rejected') return styles.rejectedBadge;
        if (isOfferExpired(item.expiryDate)) return styles.expiredBadge;
        if (item.status === 'Approved') return styles.approvedBadge;
        return item.isActive ? styles.approvedBadge : styles.expiredBadge;
    };

    const getOfferStatusTextStyle = (item: Coupon) => {
        if (item.status === 'Pending') return styles.pendingText;
        if (item.status === 'Rejected') return styles.rejectedText;
        if (isOfferExpired(item.expiryDate)) return styles.expiredText;
        if (item.status === 'Approved') return styles.approvedText;
        return item.isActive ? styles.approvedText : styles.expiredText;
    };

    return (
        <SafeScreen style={styles.container} withHeader>
            <StatusBar barStyle="dark-content" />
            <AppHeader
                title="My Offers"
                variant="primary"
                rightElement={
                    isApproved ? (
                        <Pressable
                            onPress={() =>
                                router.push({
                                    pathname: ROUTES.BUSINESS.ADD_OFFER,
                                    params: { id: business?._id },
                                } as any)
                            }
                            hitSlop={10}
                            style={({ pressed }) => [styles.headerAddBtn, pressed && styles.actionButtonPressed]}
                            accessibilityRole="button"
                            accessibilityLabel="Add new offer"
                        >
                            <MaterialIcons name="add" size={26} color={AppTheme.textInverse} />
                        </Pressable>
                    ) : null
                }
            />

            {!isApproved && (
                <View style={styles.noticeBanner}>
                    <Text style={styles.noticeText}>
                        Offers can only be submitted after your business is approved by admin.
                    </Text>
                </View>
            )}

            {isLoading && offers.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={AppTheme.primary} />
                </View>
            ) : (
                <FlatList
                    data={offers}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={[styles.listContent, { paddingBottom: scrollBottom }]}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <MaterialIcons name="local-offer" size={48} color="#9CA3AF" />
                            <Text style={styles.emptyTitle}>No Offers Yet</Text>
                            <Text style={styles.emptySubtitle}>
                                {isApproved
                                    ? 'Create discounts and promotions to attract more customers to your business.'
                                    : 'Once your business is approved by admin, you will be able to publish offers here.'}
                            </Text>
                            {isApproved && (
                                <AppButton
                                    label="Create New Offer"
                                    onPress={() =>
                                        router.push({
                                            pathname: ROUTES.BUSINESS.ADD_OFFER,
                                            params: { id: business?._id },
                                        } as any)
                                    }
                                    style={styles.emptyButton}
                                />
                            )}
                        </View>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.offerCard}>
                            <View style={styles.offerHeader}>
                                <View style={styles.offerTitleContainer}>
                                    <Text style={styles.offerTitle}>{item.title}</Text>
                                    <Text style={styles.offerSubtitle}>{item.detail}</Text>
                                </View>
                                <View style={[styles.statusBadge, getOfferStatusStyle(item)]}>
                                    <Text style={[styles.statusText, getOfferStatusTextStyle(item)]}>
                                        {getOfferStatusLabel(item)}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.offerFooter}>
                                <Text style={styles.discountText}>{item.discount}</Text>
                                <View style={styles.actions}>
                                    <Pressable
                                        onPress={() => handleEditOffer(item)}
                                        style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Edit offer ${item.title}`}
                                    >
                                        <MaterialIcons name="edit" size={20} color="#6B7280" />
                                    </Pressable>

                                    {deletingId === item._id ? (
                                        <ActivityIndicator size="small" color={AppTheme.error} style={styles.actionLoader} />
                                    ) : (
                                        <Pressable
                                            onPress={() => handleDeleteOffer(item)}
                                            style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Delete offer ${item.title}`}
                                        >
                                            <MaterialIcons name="delete-outline" size={20} color={AppTheme.error} />
                                        </Pressable>
                                    )}
                                </View>
                            </View>
                        </View>
                    )}
                />
            )}
        </SafeScreen>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppTheme.background,
    },
    listContent: {
        padding: 16,
    },
    headerAddBtn: {
        padding: 4,
    },
    noticeBanner: {
        marginHorizontal: 16,
        marginBottom: 8,
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    noticeText: {
        fontSize: Typography.sm,
        color: '#92400E',
        lineHeight: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 48,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 64,
    },
    emptyTitle: {
        fontSize: Typography.lg,
        fontWeight: '700',
        color: AppTheme.text,
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: Typography.sm,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    emptyButton: {
        minWidth: 180,
    },
    offerCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    offerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    offerTitleContainer: {
        flex: 1,
        marginRight: 12,
    },
    offerTitle: {
        fontSize: Typography.md,
        fontWeight: '700',
        color: AppTheme.text,
    },
    offerSubtitle: {
        fontSize: Typography.sm,
        color: '#6B7280',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
    },
    statusText: {
        fontSize: Typography.xs,
        fontWeight: '600',
    },
    approvedBadge: {
        backgroundColor: '#D1FAE5',
    },
    approvedText: {
        color: '#059669',
    },
    pendingBadge: {
        backgroundColor: '#FEF3C7',
    },
    pendingText: {
        color: '#D97706',
    },
    rejectedBadge: {
        backgroundColor: '#FEE2E2',
    },
    rejectedText: {
        color: AppTheme.error,
    },
    expiredBadge: {
        backgroundColor: '#FEE2E2',
    },
    expiredText: {
        color: AppTheme.primary,
    },
    offerFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: AppTheme.borderLight,
    },
    discountText: {
        fontSize: Typography.lg,
        fontWeight: '800',
        color: AppTheme.primary,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    actionButton: {
        padding: 6,
        borderRadius: 8,
    },
    actionButtonPressed: {
        opacity: 0.5,
        backgroundColor: '#F3F4F6',
    },
    actionLoader: {
        padding: 6,
    },
});
