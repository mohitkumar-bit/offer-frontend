import React from 'react';
import {
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/ui/AppHeader';

import couponService, { Coupon } from '../../services/coupon.service';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function BusinessOffersScreen() {
    const { businesses, refreshAllData } = useAuth();
    const [offers, setOffers] = React.useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [refreshing, setRefreshing] = React.useState(false);
    const insets = useSafeAreaInsets();

    const handleRefresh = async () => {
        setRefreshing(true);
        await Promise.all([
            fetchCoupons(),
            refreshAllData()
        ]);
        setRefreshing(false);
    };

    const business = businesses[0];

    React.useEffect(() => {
        if (business?._id) {
            fetchCoupons();
        }
    }, [business?._id]);

    const fetchCoupons = async () => {
        try {
            const data = await couponService.getBusinessCoupons(business._id);
            setOffers(data);
        } catch (error) {
            console.error('Failed to fetch coupons:', error);
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="My Offers" />

            <FlatList
                data={offers}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#DC2626" />
                }
                renderItem={({ item }) => (
                    <View style={styles.offerCard}>
                        <View style={styles.offerHeader}>
                            <View>
                                <Text style={styles.offerTitle}>{item.title}</Text>
                                <Text style={styles.offerSubtitle}>{item.detail}</Text>
                            </View>
                            <View style={[styles.statusBadge, !item.isActive && styles.expiredBadge]}>
                                <Text style={[styles.statusText, !item.isActive && styles.expiredText]}>
                                    {item.isActive ? 'Active' : 'Inactive'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.offerFooter}>
                            <Text style={styles.discountText}>{item.discount}</Text>
                            <View style={styles.actions}>
                                <MaterialIcons name="edit" size={20} color="#6B7280" style={{ marginRight: 16 }} />
                                <MaterialIcons name="delete-outline" size={20} color="#DC2626" />
                            </View>
                        </View>
                    </View>
                )}
                ListFooterComponent={<View style={{ height: Math.max(24, insets.bottom + 10) }} />}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    listContent: {
        padding: 16,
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
    offerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    offerSubtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    statusBadge: {
        backgroundColor: '#D1FAE5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#059669',
    },
    expiredBadge: {
        backgroundColor: '#FEE2E2',
    },
    expiredText: {
        color: '#DC2626',
    },
    offerFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    discountText: {
        fontSize: 18,
        fontWeight: '800',
        color: '#DC2626',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});
