import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { AppButton } from '../../components/ui/AppButton';
import { AppDateInput } from '../../components/ui/AppDateInput';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTheme, Typography } from '@/constants/theme';
import { AppTextInput } from '../../components/ui/AppTextInput';

import couponService from '../../services/coupon.service';
import categoryService from '../../services/category.service';
import { useAuth } from '../../context/AuthContext';
import { isAuthError } from '@/utils/session';
import { isLocalImageUri, normalizeImageUri } from '@/utils/imageUpload';

function asParamString(value: string | string[] | undefined): string {
    if (Array.isArray(value)) return value[0] || '';
    return typeof value === 'string' ? value : '';
}

export default function AddOfferScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        id?: string;
        offerId?: string;
        title?: string;
        discount?: string;
        detail?: string;
        category?: string;
        expiryDate?: string;
        image?: string;
    }>();
    const { businesses, refreshAllData } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const scrollBottom = useScrollBottomPadding();
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);

    const offerId = asParamString(params.offerId);
    const businessId = asParamString(params.id);
    const initialImage = normalizeImageUri(asParamString(params.image));
    const isEditing = Boolean(offerId);

    const [formData, setFormData] = useState({
        title: asParamString(params.title),
        discount: asParamString(params.discount),
        description: asParamString(params.detail),
        expiryDate: asParamString(params.expiryDate)
            ? new Date(asParamString(params.expiryDate)).toISOString().split('T')[0]
            : '',
        category: asParamString(params.category),
    });
    const [imageUri, setImageUri] = useState<string | null>(initialImage);
    const [imageRemoved, setImageRemoved] = useState(false);

    const business = businesses.find((b) => b._id === businessId) || businesses[0];
    const isApproved = business?.status === 'Approved';

    useEffect(() => {
        if (!offerId) return;

        setFormData({
            title: asParamString(params.title),
            discount: asParamString(params.discount),
            description: asParamString(params.detail),
            expiryDate: asParamString(params.expiryDate)
                ? new Date(asParamString(params.expiryDate)).toISOString().split('T')[0]
                : '',
            category: asParamString(params.category),
        });

        const nextImage = normalizeImageUri(asParamString(params.image));
        setImageUri(nextImage);
        setImageRemoved(false);
    }, [offerId, params.title, params.discount, params.detail, params.category, params.expiryDate, params.image]);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await categoryService.getCategories();
                const names = data.map((c) => c.name);
                setCategories(names);

                if (names.length > 0) {
                    const businessCategory = business?.businessType;
                    const defaultCategory = businessCategory && names.includes(businessCategory)
                        ? businessCategory
                        : names[0];
                    setFormData((prev) => ({ ...prev, category: prev.category || defaultCategory }));
                }
            } catch (error) {
                console.error('Failed to load categories:', error);
            } finally {
                setIsLoadingCategories(false);
            }
        };

        loadCategories();
    }, [business?.businessType]);

    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert('Permission Denied', 'Please allow photo library access to upload an offer image.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            const pickedUri = normalizeImageUri(result.assets[0]?.uri);
            if (!pickedUri) {
                Alert.alert('Error', 'Could not read the selected image. Please try again.');
                return;
            }
            setImageUri(pickedUri);
            setImageRemoved(false);
        }
    };

    const handleSubmit = async () => {
        if (!isApproved) {
            Alert.alert('Notice', 'Your business must be approved by admin before submitting offers.');
            return;
        }

        if (!formData.title?.trim() || !formData.discount?.trim() || !formData.category?.trim() || !business?._id) {
            Alert.alert('Required Fields', 'Please fill in all required fields (title, discount, category).');
            return;
        }

        setIsLoading(true);
        try {
            let parsedDate = undefined;
            if (formData.expiryDate) {
                if (/^\d{4}-\d{2}-\d{2}$/.test(formData.expiryDate.trim())) {
                    const [y, m, d] = formData.expiryDate.trim().split('-').map(Number);
                    parsedDate = new Date(y, m - 1, d, 23, 59, 59, 999).toISOString();
                } else {
                    const d = new Date(formData.expiryDate);
                    if (!Number.isNaN(d.getTime())) {
                        parsedDate = d.toISOString();
                    }
                }
            }

            const nextImageUri = imageRemoved
                ? null
                : isLocalImageUri(imageUri)
                  ? imageUri
                  : undefined;

            if (isEditing && offerId) {
                await couponService.updateCoupon(offerId, {
                    title: formData.title.trim(),
                    discount: formData.discount.trim(),
                    detail: formData.description.trim(),
                    category: formData.category.trim(),
                    location: business.location || 'Ranchi',
                    expiryDate: parsedDate,
                    ...(nextImageUri !== undefined ? { imageUri: nextImageUri } : {}),
                });
                await refreshAllData();
                Alert.alert('Success', 'Offer updated and submitted for approval!', [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            } else {
                await couponService.createCoupon({
                    businessId: business._id,
                    title: formData.title.trim(),
                    discount: formData.discount.trim(),
                    detail: formData.description.trim(),
                    category: formData.category.trim(),
                    location: business.location || 'Ranchi',
                    expiryDate: parsedDate,
                    imageUri: isLocalImageUri(imageUri) ? imageUri : null,
                });
                await refreshAllData();
                Alert.alert('Success', 'Offer submitted for admin approval!', [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            }
        } catch (error: any) {
            console.error('Failed to save offer:', error);
            if (isAuthError(error)) {
                return;
            }
            Alert.alert('Error', error.response?.data?.message || error.message || 'Failed to save offer');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeScreen style={styles.container} withHeader>
            <StatusBar barStyle="dark-content" />
            <AppHeader title={isEditing ? 'Edit Offer' : 'Create New Offer'} variant="primary" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
                showsVerticalScrollIndicator={false}>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Offer Image</Text>
                    <Pressable style={styles.imagePicker} onPress={pickImage}>
                        {normalizeImageUri(imageUri) ? (
                            <Image
                                source={{ uri: normalizeImageUri(imageUri)! }}
                                style={styles.offerImage}
                                contentFit="cover"
                            />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <MaterialIcons name="add-a-photo" size={32} color="#9CA3AF" />
                                <Text style={styles.imagePlaceholderText}>Tap to upload offer image</Text>
                            </View>
                        )}
                    </Pressable>
                    {imageUri ? (
                        <Pressable
                            onPress={() => {
                                setImageUri(null);
                                setImageRemoved(true);
                            }}
                            style={styles.removeImageBtn}>
                            <Text style={styles.removeImageText}>Remove image</Text>
                        </Pressable>
                    ) : null}

                    <Text style={styles.label}>Offer Title</Text>
                    <AppTextInput
                        placeholder="e.g. Summer Special Sale"
                        variant="filled"
                        value={formData.title}
                        onChangeText={(v) => updateField('title', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Discount Value (e.g. 20% OFF)</Text>
                    <AppTextInput
                        placeholder="e.g. 20% OFF"
                        variant="filled"
                        value={formData.discount}
                        onChangeText={(v) => updateField('discount', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Expiry Date</Text>
                    <AppDateInput
                        value={formData.expiryDate}
                        onChange={(v) => updateField('expiryDate', v)}
                        placeholder="Select expiry date"
                    />

                    <Text style={styles.label}>Category</Text>
                    <Pressable
                        style={[styles.pickerButton, isLoadingCategories && styles.pickerDisabled]}
                        onPress={() => setShowCategoryModal(true)}
                        disabled={isLoadingCategories || categories.length === 0}
                    >
                        <Text style={[styles.pickerText, !formData.category && styles.placeholderText]}>
                            {isLoadingCategories
                                ? 'Loading categories...'
                                : formData.category || 'Select category'}
                        </Text>
                        <MaterialIcons name="arrow-drop-down" size={24} color="#6B7280" />
                    </Pressable>

                    <Text style={styles.label}>Offer Description</Text>
                    <AppTextInput
                        placeholder="Describe your offer details..."
                        variant="filled"
                        multiline
                        numberOfLines={4}
                        value={formData.description}
                        onChangeText={(v) => updateField('description', v)}
                        style={styles.textArea}
                    />
                </View>

                {!isApproved && (
                    <View style={styles.noticeBanner}>
                        <Text style={styles.noticeText}>
                            Your business must be approved before you can submit offers for review.
                        </Text>
                    </View>
                )}

                <AppButton
                    label={isLoading ? (isEditing ? 'Saving...' : 'Submitting...') : (isEditing ? 'Save Changes' : 'Submit for Approval')}
                    onPress={handleSubmit}
                    disabled={isLoading || !isApproved}
                    style={styles.publishBtn}
                />
            </ScrollView>

            {/* Category Modal */}
            <Modal
                visible={showCategoryModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Category</Text>
                            <Pressable onPress={() => setShowCategoryModal(false)}>
                                <MaterialIcons name="close" size={24} color="#374151" />
                            </Pressable>
                        </View>
                        <ScrollView style={styles.modalScroll}>
                            {categories.length > 0 ? (
                                categories.map((cat) => (
                                    <Pressable
                                        key={cat}
                                        style={styles.categoryOption}
                                        onPress={() => {
                                            updateField('category', cat);
                                            setShowCategoryModal(false);
                                        }}
                                    >
                                        <Text style={[
                                            styles.categoryOptionText,
                                            formData.category === cat && styles.categoryOptionSelected
                                        ]}>{cat}</Text>
                                        {formData.category === cat && (
                                            <MaterialIcons name="check" size={20} color="#2563EB" />
                                        )}
                                    </Pressable>
                                ))
                            ) : (
                                <Text style={styles.emptyCategoriesText}>
                                    No categories available. Ask admin to add categories.
                                </Text>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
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
        padding: 16,
        paddingBottom: 32,
    },
    formSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 24,
    },
    label: {
        fontSize: Typography.sm,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    imagePicker: {
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: AppTheme.background,
    },
    offerImage: {
        width: '100%',
        height: 180,
    },
    imagePlaceholder: {
        height: 180,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    imagePlaceholderText: {
        fontSize: Typography.sm,
        color: '#9CA3AF',
    },
    removeImageBtn: {
        alignSelf: 'flex-start',
        marginBottom: 16,
    },
    removeImageText: {
        fontSize: Typography.sm,
        color: '#DC2626',
        fontWeight: '600',
    },
    mb16: {
        marginBottom: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    publishBtn: {
        marginTop: 8,
    },
    noticeBanner: {
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    noticeText: {
        fontSize: Typography.sm,
        color: '#92400E',
        lineHeight: 20,
    },
    pickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: AppTheme.background,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 16,
    },
    pickerDisabled: {
        opacity: 0.6,
    },
    pickerText: {
        fontSize: Typography.sm,
        color: AppTheme.text,
    },
    placeholderText: {
        color: '#9CA3AF',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '70%',
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalTitle: {
        fontSize: Typography.lg,
        fontWeight: '700',
        color: AppTheme.text,
    },
    modalScroll: {
        paddingHorizontal: 20,
    },
    categoryOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E7EB',
    },
    categoryOptionText: {
        fontSize: Typography.md,
        color: '#374151',
    },
    categoryOptionSelected: {
        color: '#2563EB',
        fontWeight: '600',
    },
    emptyCategoriesText: {
        fontSize: Typography.sm,
        color: AppTheme.textMuted,
        textAlign: 'center',
        paddingVertical: 24,
    },
});
