import React from 'react';
import {
    FlatList,
    Image,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/ui/AppHeader';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppTheme, Typography } from '@/constants/theme';
import { useAuth } from '../../context/AuthContext';
import { Business } from '../../services/business.service';

const getStatusConfig = (status: Business['status']) => {
    switch (status) {
        case 'Approved':
            return {
                icon: 'check-circle' as const,
                iconColor: '#059669',
                label: 'Approved',
                badgeStyle: styles.approvedBadge,
                textStyle: styles.approvedText,
                message: 'Your business is live. You can add offers and coupons.',
            };
        case 'Rejected':
            return {
                icon: 'cancel' as const,
                iconColor: AppTheme.error,
                label: 'Rejected',
                badgeStyle: styles.rejectedBadge,
                textStyle: styles.rejectedText,
                message: 'Your registration was rejected. Update your business details and contact support if needed.',
            };
        default:
            return {
                icon: 'hourglass-top' as const,
                iconColor: '#D97706',
                label: 'Pending',
                badgeStyle: styles.pendingBadge,
                textStyle: styles.pendingText,
                message: 'Your registration is under admin review. You will be notified once approved.',
            };
    }
};

export default function RegistrationRequestsScreen() {
    const { businesses, refreshAllData } = useAuth();
    const scrollBottom = useScrollBottomPadding();
    const [refreshing, setRefreshing] = React.useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        await refreshAllData();
        setRefreshing(false);
    };

    return (
        <SafeScreen style={styles.container} withHeader>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="Registration Requests" variant="primary" />

            <FlatList
                data={businesses}
                keyExtractor={(item) => item._id}
                contentContainerStyle={[styles.listContent, { paddingBottom: scrollBottom }]}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={AppTheme.primary} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="assignment-turned-in" size={64} color={AppTheme.primary} />
                        <Text style={styles.emptyTitle}>No registration requests</Text>
                        <Text style={styles.emptySubtitle}>
                            Register a business from your profile to submit a request for admin approval.
                        </Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const status = getStatusConfig(item.status);

                    return (
                        <View style={styles.requestCard}>
                            <View style={styles.cardHeader}>
                                <Image
                                    source={{
                                        uri: item.thumbnail || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=200&auto=format&fit=crop',
                                    }}
                                    style={styles.thumbnail}
                                />
                                <View style={styles.headerInfo}>
                                    <Text style={styles.shopName}>{item.shopName}</Text>
                                    <Text style={styles.location}>{item.location}</Text>
                                    <Text style={styles.businessType}>{item.businessType}</Text>
                                </View>
                                <View style={[styles.statusBadge, status.badgeStyle]}>
                                    <MaterialIcons name={status.icon} size={14} color={status.iconColor} />
                                    <Text style={[styles.statusText, status.textStyle]}>{status.label}</Text>
                                </View>
                            </View>

                            <View style={styles.details}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Owner</Text>
                                    <Text style={styles.detailValue}>{item.ownerName}</Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Email</Text>
                                    <Text style={styles.detailValue}>{item.email}</Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Promo Code</Text>
                                    <Text style={styles.detailValue}>{item.promoCode || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.messageBox}>
                                <MaterialIcons name="info-outline" size={18} color="#6B7280" />
                                <Text style={styles.messageText}>{status.message}</Text>
                            </View>
                        </View>
                    );
                }}
            />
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
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        marginTop: 80,
    },
    emptyTitle: {
        fontSize: Typography.lg,
        fontWeight: '700',
        color: AppTheme.text,
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: Typography.sm,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
    requestCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    thumbnail: {
        width: 56,
        height: 56,
        borderRadius: 12,
        marginRight: 12,
    },
    headerInfo: {
        flex: 1,
        paddingRight: 8,
    },
    shopName: {
        fontSize: Typography.md,
        fontWeight: '700',
        color: AppTheme.text,
    },
    location: {
        fontSize: Typography.sm,
        color: '#6B7280',
        marginTop: 2,
    },
    businessType: {
        fontSize: Typography.xs,
        color: AppTheme.primary,
        marginTop: 4,
        fontWeight: '600',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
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
    details: {
        gap: 8,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: Typography.sm,
        color: '#6B7280',
    },
    detailValue: {
        fontSize: Typography.sm,
        fontWeight: '600',
        color: AppTheme.text,
        flexShrink: 1,
        textAlign: 'right',
        marginLeft: 16,
    },
    messageBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        backgroundColor: AppTheme.surfaceMuted,
        borderRadius: 12,
        padding: 12,
    },
    messageText: {
        flex: 1,
        fontSize: Typography.sm,
        color: '#4B5563',
        lineHeight: 20,
    },
});
