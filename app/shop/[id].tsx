import React, { useEffect, useState } from 'react';
import {
    Pressable,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { ROUTES } from '../../constants/routes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import couponService, { Coupon } from '../../services/coupon.service';

export default function ShopOffersScreen() {
    const router = useRouter();
    const { id, shopName } = useLocalSearchParams<{ id: string; shopName?: string }>();
    const { toggleSaveOffer, savedOffers, allBusinesses, refreshAllData } = useAuth();
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        await Promise.all([
            fetchShopOffers(),
            refreshAllData()
        ]);
        setRefreshing(false);
    };

    const [offers, setOffers] = useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const business = allBusinesses.find(b => b._id === id);
    const displayName = shopName || business?.shopName || 'Shop';

    useEffect(() => {
        if (id) {
            fetchShopOffers();
        }
    }, [id]);

    const fetchShopOffers = async () => {
        try {
            const data = await couponService.getAllCoupons(id);
            setOffers(data);
        } catch (error) {
            console.error('Failed to fetch shop offers:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const isOfferSaved = (id: string) => savedOffers.some(o => o._id === id);

    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#B91C1C" />

            {/* Header matching fashion-offers */}
            <View style={[styles.header, { paddingTop: Math.max(12, insets.top) }]}>
                <Text style={styles.backText} onPress={() => router.back()}>
                    {'<Back'}
                </Text>
                <Text style={styles.headerTitle}>{displayName}</Text>
                <View style={styles.headerAvatar} />
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <MaterialIcons name="search" size={20} color="#6B7280" />
                <TextInput
                    placeholder={`Search in ${displayName}`}
                    placeholderTextColor="#9CA3AF"
                    style={styles.searchInput}
                />
                <MaterialIcons name="mic-none" size={20} color="#6B7280" />
            </View>

            {isLoading ? (
                <View style={styles.centerContainer}>
                    <Text>Loading offers...</Text>
                </View>
            ) : (
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#B91C1C" />
                    }>

                    <Text style={styles.sectionTitle}>Offers from {displayName}</Text>

                    {offers.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <MaterialIcons name="local-offer" size={64} color="#D1D5DB" />
                            <Text style={styles.emptyText}>No active offers for this shop yet.</Text>
                        </View>
                    ) : (
                        <View style={styles.grid}>
                            {offers.map((offer) => (
                                <Pressable
                                    key={offer._id}
                                    style={styles.card}
                                    android_ripple={{ color: '#F3F4F6' }}
                                    onPress={() =>
                                        router.push({
                                            pathname: ROUTES.DYNAMIC.OFFER,
                                            params: { id: offer._id },
                                        } as any)
                                    }>
                                    <Image
                                        source={{ uri: offer.image || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=300&auto=format&fit=crop' }}
                                        style={styles.cardImage}
                                        contentFit="cover"
                                    />
                                    <View style={styles.cardBody}>
                                        <View style={styles.cardHeaderRow}>
                                            <Text numberOfLines={1} style={styles.cardTitle}>
                                                {offer.title}
                                            </Text>
                                            <Pressable onPress={() => toggleSaveOffer(offer)}>
                                                <MaterialIcons
                                                    name={isOfferSaved(offer._id) ? "bookmark" : "bookmark-border"}
                                                    size={20}
                                                    color={isOfferSaved(offer._id) ? "#2563EB" : "#9CA3AF"}
                                                />
                                            </Pressable>
                                        </View>
                                        <Text numberOfLines={1} style={styles.cardSubtitle}>{offer.detail}</Text>
                                        <Text style={styles.cardDiscount}>{offer.discount}</Text>
                                        <Text style={styles.cardCategory}>{offer.category}</Text>
                                    </View>
                                    <View style={styles.viewButton}>
                                        <Text style={styles.viewButtonText}>View</Text>
                                    </View>
                                </Pressable>
                            ))}
                        </View>
                    )}

                    <View style={{ height: Math.max(24, insets.bottom + 10) }} />
                </ScrollView>
            )}
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#B91C1C',
        paddingTop: 12,
        paddingHorizontal: 16,
        paddingBottom: 34,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backText: {
        fontSize: 14,
        color: '#F9FAFB',
        padding: 4,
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
        opacity: 0, // hide it to balance flex but keep spacing, assuming no avatar needed here for public view
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        marginTop: -16,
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
        paddingTop: 20,
        paddingBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 14,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 14,
    },
    card: {
        width: '48%',
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        padding: 8,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: '#E5E7EB',
    },
    cardImage: {
        height: 90,
        borderRadius: 12,
        backgroundColor: '#D1D5DB',
        marginBottom: 8,
    },
    cardBody: {
        marginBottom: 8,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 4,
        marginBottom: 4,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#111827',
    },
    cardSubtitle: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    cardDiscount: {
        marginTop: 6,
        fontSize: 13,
        fontWeight: '700',
        color: '#DC2626',
    },
    cardCategory: {
        fontSize: 11,
        color: '#6B7280',
    },
    viewButton: {
        marginTop: 4,
        borderRadius: 999,
        backgroundColor: '#DC2626',
        paddingVertical: 6,
    },
    viewButtonText: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 100,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#9CA3AF',
        textAlign: 'center',
    },
});
