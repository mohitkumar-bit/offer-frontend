import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
    Image,
    Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTheme, Typography } from '@/constants/theme';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { AppButton } from '../../components/ui/AppButton';
import { SearchableSelectModal, SelectOption } from '@/components/ui/SearchableSelectModal';
import businessService from '../../services/business.service';
import categoryService from '../../services/category.service';
import locationService, { ApiCityLocation, ApiStateLocation } from '@/services/location.service';
import { isAuthError } from '@/utils/session';

export default function BusinessDetailsEditScreen() {
    const router = useRouter();
    const { businesses, refreshBusinesses } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showStateModal, setShowStateModal] = useState(false);
    const [showCityModal, setShowCityModal] = useState(false);
    const [states, setStates] = useState<ApiStateLocation[]>([]);
    const [cities, setCities] = useState<ApiCityLocation[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(true);
    const scrollBottom = useScrollBottomPadding();

    const business = businesses[0];

    const [formData, setFormData] = useState({
        shopName: business?.shopName || '',
        address: business?.address || business?.location || '',
        pincode: business?.pincode || '',
        nearby: business?.nearby || '',
        phone: business?.phone || '',
        email: business?.email || '',
        businessType: business?.businessType || '',
    });
    const [selectedStateCode, setSelectedStateCode] = useState(business?.state || '');
    const [selectedCity, setSelectedCity] = useState(business?.city || '');

    const [image, setImage] = useState<string | null>(business?.thumbnail || null);

    useEffect(() => {
        if (!business) return;

        setFormData({
            shopName: business.shopName || '',
            address: business.address || business.location || '',
            pincode: business.pincode || '',
            nearby: business.nearby || '',
            phone: business.phone || '',
            email: business.email || '',
            businessType: business.businessType || '',
        });
        setSelectedStateCode(business.state || '');
        setSelectedCity(business.city || '');
        setImage(business.thumbnail || null);
    }, [business?._id]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [categoryData, statesData, citiesData] = await Promise.all([
                    categoryService.getCategories(),
                    locationService.getStates(),
                    locationService.getCities(),
                ]);
                setCategories(categoryData.map((c) => c.name));
                setStates(statesData);
                setCities(citiesData);
            } catch (error) {
                console.error('Failed to load form data:', error);
            } finally {
                setIsLoadingLocations(false);
            }
        };

        loadData();
    }, []);

    const selectedState = useMemo(
        () => states.find((state) => state.code === selectedStateCode) || null,
        [states, selectedStateCode]
    );

    const stateOptions: SelectOption[] = useMemo(
        () =>
            states.map((state) => ({
                id: state.code,
                label: state.name,
                subtitle: state.code,
            })),
        [states]
    );

    const cityOptions: SelectOption[] = useMemo(() => {
        if (!selectedStateCode) return [];

        return cities
            .filter((city) => city.state?.code === selectedStateCode)
            .map((city) => ({
                id: city._id,
                label: city.name,
                subtitle: city.label,
            }));
    }, [cities, selectedStateCode]);

    const selectedCityId = useMemo(
        () => cities.find((city) => city.name === selectedCity && city.state?.code === selectedStateCode)?._id,
        [cities, selectedCity, selectedStateCode]
    );

    const stateDisplay = selectedState
        ? `${selectedState.name} (${selectedState.code})`
        : 'Select state';

    const updateField = (field: keyof typeof formData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleStateSelect = (option: SelectOption) => {
        const nextStateCode = option.id;
        const cityStillValid = cities.some(
            (city) => city.name === selectedCity && city.state?.code === nextStateCode
        );

        setSelectedStateCode(nextStateCode);
        if (!cityStillValid) {
            setSelectedCity('');
        }
        setShowStateModal(false);
    };

    const handleCitySelect = (option: SelectOption) => {
        const cityRecord = cities.find((city) => city._id === option.id);
        if (!cityRecord) return;

        setSelectedCity(cityRecord.name);
        setShowCityModal(false);
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!business?._id) return;

        if (
            !formData.shopName.trim() ||
            !selectedStateCode ||
            !formData.address.trim() ||
            !formData.pincode.trim() ||
            !formData.businessType
        ) {
            Alert.alert(
                'Missing fields',
                'Please fill shop name, state, address, pincode, and business type. City is optional.'
            );
            return;
        }

        if (!/^\d{6}$/.test(formData.pincode.trim())) {
            Alert.alert('Invalid pincode', 'Pincode must be 6 digits.');
            return;
        }

        setIsLoading(true);
        try {
            await businessService.updateBusiness(business._id, {
                shopName: formData.shopName.trim(),
                state: selectedStateCode,
                city: selectedCity || '',
                address: formData.address.trim(),
                pincode: formData.pincode.trim(),
                nearby: formData.nearby.trim(),
                phone: formData.phone,
                email: formData.email,
                businessType: formData.businessType,
                imageUri: image && image !== business.thumbnail ? image : null,
            });
            await refreshBusinesses();
            Alert.alert('Success', 'Business details updated successfully!');
            router.back();
        } catch (error: any) {
            console.error('Failed to update business:', error);
            if (isAuthError(error)) return;
            Alert.alert('Error', error.response?.data?.message || 'Failed to update business');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeScreen style={styles.container} withHeader>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="Edit Business Info" variant="primary" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
                showsVerticalScrollIndicator={false}>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Shop Photo</Text>
                    <Pressable onPress={pickImage} style={styles.imagePicker}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.previewImage} />
                        ) : (
                            <View style={styles.placeholderContainer}>
                                <MaterialIcons name="add-a-photo" size={32} color="#9CA3AF" />
                                <Text style={styles.placeholderText}>Choose Shop Cover Photo</Text>
                            </View>
                        )}
                    </Pressable>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Shop Name</Text>
                    <AppTextInput
                        variant="filled"
                        value={formData.shopName}
                        onChangeText={(v) => updateField('shopName', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.sectionHeading}>Shop Location</Text>

                    <Text style={styles.label}>
                        State <Text style={styles.required}>*</Text>
                    </Text>
                    <Pressable style={styles.pickerButton} onPress={() => setShowStateModal(true)}>
                        <Text style={[styles.pickerText, !selectedStateCode && styles.pickerPlaceholder]}>
                            {isLoadingLocations ? 'Loading states...' : stateDisplay}
                        </Text>
                        <MaterialIcons name="keyboard-arrow-down" size={24} color="#6B7280" />
                    </Pressable>

                    <Text style={[styles.label, styles.labelSpaced]}>City (optional)</Text>
                    <Pressable
                        style={[styles.pickerButton, !selectedStateCode && styles.pickerDisabled]}
                        onPress={() => {
                            if (!selectedStateCode) {
                                Alert.alert('Select state first', 'Please choose a state before selecting a city.');
                                return;
                            }
                            setShowCityModal(true);
                        }}>
                        <Text style={[styles.pickerText, !selectedCity && styles.pickerPlaceholder]}>
                            {selectedCity || (selectedStateCode ? 'Select city (optional)' : 'Select state first')}
                        </Text>
                        <MaterialIcons name="keyboard-arrow-down" size={24} color="#6B7280" />
                    </Pressable>

                    <Text style={[styles.label, styles.labelSpaced]}>
                        Shop Address <Text style={styles.required}>*</Text>
                    </Text>
                    <AppTextInput
                        variant="filled"
                        placeholder="Street, area, building"
                        value={formData.address}
                        onChangeText={(v) => updateField('address', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>
                        Pincode <Text style={styles.required}>*</Text>
                    </Text>
                    <AppTextInput
                        variant="filled"
                        keyboardType="number-pad"
                        maxLength={6}
                        placeholder="6-digit pincode"
                        value={formData.pincode}
                        onChangeText={(v) => updateField('pincode', v.replace(/\D/g, ''))}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Nearby landmark (optional)</Text>
                    <AppTextInput
                        variant="filled"
                        placeholder="e.g. Near City Mall"
                        value={formData.nearby}
                        onChangeText={(v) => updateField('nearby', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Phone Number</Text>
                    <AppTextInput
                        variant="filled"
                        keyboardType="phone-pad"
                        value={formData.phone}
                        onChangeText={(v) => updateField('phone', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Email Address</Text>
                    <AppTextInput
                        variant="filled"
                        keyboardType="email-address"
                        value={formData.email}
                        onChangeText={(v) => updateField('email', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Business Type</Text>
                    <Pressable
                        style={styles.pickerButton}
                        onPress={() => setShowCategoryModal(true)}
                    >
                        <Text style={[styles.pickerText, !formData.businessType && styles.pickerPlaceholder]}>
                            {formData.businessType || 'Select category'}
                        </Text>
                        <MaterialIcons name="arrow-drop-down" size={24} color="#6B7280" />
                    </Pressable>
                </View>

                <AppButton
                    label="Save Changes"
                    onPress={handleSave}
                    loading={isLoading}
                    style={styles.saveBtn}
                />
            </ScrollView>

            <Modal
                visible={showCategoryModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Shop Category</Text>
                            <Pressable onPress={() => setShowCategoryModal(false)}>
                                <MaterialIcons name="close" size={24} color="#374151" />
                            </Pressable>
                        </View>
                        <ScrollView style={styles.modalScroll}>
                            {categories.map((cat) => (
                                <Pressable
                                    key={cat}
                                    style={styles.categoryOption}
                                    onPress={() => {
                                        updateField('businessType', cat);
                                        setShowCategoryModal(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.categoryOptionText,
                                            formData.businessType === cat && styles.categoryOptionSelected,
                                        ]}
                                    >
                                        {cat}
                                    </Text>
                                    {formData.businessType === cat && (
                                        <MaterialIcons name="check" size={20} color={AppTheme.primary} />
                                    )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <SearchableSelectModal
                visible={showStateModal}
                title="Select State"
                placeholder="Search state or code..."
                options={stateOptions}
                selectedId={selectedStateCode}
                isLoading={isLoadingLocations}
                emptyText="No states found"
                onClose={() => setShowStateModal(false)}
                onSelect={handleStateSelect}
            />

            <SearchableSelectModal
                visible={showCityModal}
                title="Select City (optional)"
                placeholder="Search city..."
                options={cityOptions}
                selectedId={selectedCityId}
                isLoading={isLoadingLocations}
                emptyText="No cities found in this state"
                onClose={() => setShowCityModal(false)}
                onSelect={handleCitySelect}
            />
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
        marginBottom: 16,
    },
    sectionHeading: {
        fontSize: Typography.md,
        fontWeight: '700',
        color: AppTheme.text,
        marginBottom: 12,
        marginTop: 4,
    },
    label: {
        fontSize: Typography.sm,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    labelSpaced: {
        marginTop: 16,
    },
    required: {
        color: AppTheme.error,
    },
    imagePicker: {
        width: '100%',
        height: 160,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    placeholderText: {
        fontSize: Typography.sm,
        color: '#9CA3AF',
        fontWeight: '600',
    },
    mb16: {
        marginBottom: 16,
    },
    saveBtn: {
        marginTop: 8,
    },
    pickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    pickerDisabled: {
        opacity: 0.7,
    },
    pickerText: {
        fontSize: Typography.md,
        color: AppTheme.text,
        fontWeight: '500',
        flex: 1,
        paddingRight: 8,
    },
    pickerPlaceholder: {
        color: AppTheme.textMuted,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '70%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: AppTheme.borderLight,
    },
    modalTitle: {
        fontSize: Typography.lg,
        fontWeight: '700',
        color: AppTheme.text,
    },
    modalScroll: {
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    categoryOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: AppTheme.borderLight,
    },
    categoryOptionText: {
        fontSize: Typography.md,
        color: AppTheme.text,
    },
    categoryOptionSelected: {
        color: AppTheme.primary,
        fontWeight: '700',
    },
});
