import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { AppButton } from '../../components/ui/AppButton';
import { SearchableSelectModal, SelectOption } from '@/components/ui/SearchableSelectModal';
import { AppTheme, Typography } from '@/constants/theme';
import { ROUTES } from '../../constants/routes';
import businessService from '../../services/business.service';
import categoryService from '../../services/category.service';
import locationService, { ApiCityLocation, ApiStateLocation } from '@/services/location.service';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { isAuthError } from '@/utils/session';

export default function ProfileBusinessOwnerScreen() {
  const router = useRouter();
  const { user, refreshBusinesses } = useAuth();
  const scrollBottom = useScrollBottomPadding();
  const [categories, setCategories] = useState<string[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    phoneNumber: '',
    address: '',
    pincode: '',
    nearby: '',
    details: '',
    businessType: '',
  });
  const [selectedStateCode, setSelectedStateCode] = useState(user?.state || '');
  const [selectedCity, setSelectedCity] = useState(user?.city || '');
  const [states, setStates] = useState<ApiStateLocation[]>([]);
  const [cities, setCities] = useState<ApiCityLocation[]>([]);
  const [showStateModal, setShowStateModal] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);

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
        setIsLoadingCategories(false);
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

  const handleSubmit = async () => {
    if (
      !formData.shopName ||
      !formData.ownerName ||
      !formData.phoneNumber ||
      !selectedStateCode ||
      !formData.address ||
      !formData.pincode ||
      !formData.businessType
    ) {
      Alert.alert(
        'Missing fields',
        'Please fill shop details, state, address, pincode, and category. City is optional.'
      );
      return;
    }

    if (formData.phoneNumber.length !== 10) {
      Alert.alert('Invalid phone', 'Phone number must be 10 digits.');
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      Alert.alert('Invalid pincode', 'Pincode must be 6 digits.');
      return;
    }

    try {
      setIsUploading(true);

      await businessService.registerBusiness({
        shopName: formData.shopName,
        ownerName: formData.ownerName,
        phone: formData.phoneNumber,
        state: selectedStateCode,
        city: selectedCity || undefined,
        address: formData.address.trim(),
        pincode: formData.pincode.trim(),
        nearby: formData.nearby.trim() || undefined,
        businessType: formData.businessType,
        email: user?.email || '',
        details: formData.details.trim() || undefined,
        imageUri: image,
      });
      await refreshBusinesses();

      Alert.alert('Success', 'Business registered successfully!');
      router.replace(ROUTES.BUSINESS.DASHBOARD as never);
    } catch (error: any) {
      console.error('Registration failed:', error);
      if (isAuthError(error)) return;
      const message =
        error.code === 'ECONNABORTED'
          ? 'Upload timed out. Try again with a smaller photo or better network.'
          : error.message === 'Network Error'
            ? 'Upload failed on this device. Try again without a photo, or reload the app.'
            : error.response?.data?.message ||
              error.message ||
              'Failed to register business';
      Alert.alert('Registration failed', message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="dark-content" />

      <AppHeader title="Add Store" variant="primary" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}>

        <View style={styles.bannerCard}>
          <Text style={styles.bannerText}>
            List Your Shop and Start Growing Your Business !
          </Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionHeading}>Business Information</Text>
          <AppTextInput
            placeholder="Shop Name"
            variant="filled"
            value={formData.shopName}
            onChangeText={(v) => updateField('shopName', v)}
            containerStyle={styles.mb10}
          />
          <AppTextInput
            placeholder="Owner Name"
            variant="filled"
            value={formData.ownerName}
            onChangeText={(v) => updateField('ownerName', v)}
            containerStyle={styles.mb10}
          />
          <AppTextInput
            placeholder="Phone Number"
            variant="filled"
            keyboardType="phone-pad"
            value={formData.phoneNumber}
            onChangeText={(v) => updateField('phoneNumber', v)}
            containerStyle={styles.mb10}
          />

          <Text style={styles.fieldLabel}>Shop Category</Text>
          <Pressable
            style={styles.pickerButton}
            onPress={() => setShowCategoryModal(true)}
            disabled={isLoadingCategories}
          >
            <Text style={[styles.pickerText, !formData.businessType && styles.pickerPlaceholder]}>
              {isLoadingCategories
                ? 'Loading categories...'
                : formData.businessType || 'Select shop category'}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#6B7280" />
          </Pressable>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionHeading}>Shop Photo</Text>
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
          <Text style={styles.sectionHeading}>Shop Location</Text>

          <Text style={styles.fieldLabel}>
            State <Text style={styles.required}>*</Text>
          </Text>
          <Pressable style={styles.pickerButton} onPress={() => setShowStateModal(true)}>
            <Text style={[styles.pickerText, !selectedStateCode && styles.pickerPlaceholder]}>
              {isLoadingLocations ? 'Loading states...' : stateDisplay}
            </Text>
            <MaterialIcons name="keyboard-arrow-down" size={24} color="#6B7280" />
          </Pressable>

          <Text style={[styles.fieldLabel, styles.fieldLabelSpaced]}>City (optional)</Text>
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

          <AppTextInput
            placeholder="Shop Address"
            variant="filled"
            value={formData.address}
            onChangeText={(v) => updateField('address', v)}
            containerStyle={styles.fieldSpaced}
          />
          <AppTextInput
            placeholder="Pincode"
            variant="filled"
            keyboardType="number-pad"
            maxLength={6}
            value={formData.pincode}
            onChangeText={(v) => updateField('pincode', v.replace(/\D/g, ''))}
            containerStyle={styles.fieldSpaced}
          />
          <AppTextInput
            placeholder="Nearby landmark (optional)"
            variant="filled"
            value={formData.nearby}
            onChangeText={(v) => updateField('nearby', v)}
            containerStyle={styles.fieldSpaced}
          />
          <AppTextInput
            placeholder="Additional shop details (optional)"
            variant="filled"
            multiline
            value={formData.details}
            onChangeText={(v) => updateField('details', v)}
          />
        </View>

        <AppButton
          label="Submit for Approval"
          onPress={handleSubmit}
          loading={isUploading}
          style={styles.submitBtn}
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
              {categories.length > 0 ? (
                categories.map((cat) => (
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
                ))
              ) : (
                <Text style={styles.emptyCategoriesText}>
                  No categories available. Please contact admin.
                </Text>
              )}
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  bannerCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: AppTheme.border,
    marginBottom: 14,
  },
  bannerText: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  formSection: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: AppTheme.border,
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: AppTheme.text,
    marginBottom: 8,
  },
  fieldLabelSpaced: {
    marginTop: 12,
  },
  fieldSpaced: {
    marginTop: 12,
  },
  required: {
    color: AppTheme.error,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppTheme.surfaceMuted,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  pickerText: {
    fontSize: Typography.md,
    color: AppTheme.text,
    fontWeight: '500',
  },
  pickerPlaceholder: {
    color: AppTheme.textMuted,
  },
  pickerDisabled: {
    opacity: 0.7,
  },
  imagePicker: {
    width: '100%',
    height: 160,
    backgroundColor: AppTheme.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppTheme.border,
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
    color: AppTheme.textMuted,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 6,
  },
  mb10: {
    marginBottom: 10,
  },
  mb8: {
    marginBottom: 8,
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
  emptyCategoriesText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
