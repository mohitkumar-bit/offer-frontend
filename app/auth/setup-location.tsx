import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { SearchableSelectModal, SelectOption } from '@/components/ui/SearchableSelectModal';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppTheme, Typography } from '@/constants/theme';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import locationService, { ApiCityLocation, ApiStateLocation } from '@/services/location.service';
import { setSelectedLocation } from '@/utils/locationStorage';

export default function SetupLocationScreen() {
  const router = useRouter();
  const scrollBottom = useScrollBottomPadding();
  const { updateProfile } = useAuth();

  const [selectedStateCode, setSelectedStateCode] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [states, setStates] = useState<ApiStateLocation[]>([]);
  const [cities, setCities] = useState<ApiCityLocation[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [showStateModal, setShowStateModal] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadLocations = async () => {
      try {
        setIsLoadingLocations(true);
        const [statesData, citiesData] = await Promise.all([
          locationService.getStates(),
          locationService.getCities(),
        ]);
        setStates(statesData);
        setCities(citiesData);
      } catch (error) {
        console.warn('Failed to load locations:', error);
        Alert.alert('Error', 'Could not load states. Please try again.');
      } finally {
        setIsLoadingLocations(false);
      }
    };

    loadLocations();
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

  const handleContinue = async () => {
    if (!selectedStateCode) {
      Alert.alert('State required', 'Please select your state to continue.');
      return;
    }

    setIsSaving(true);
    try {
      const cityRecord = selectedCity
        ? cities.find((city) => city.name === selectedCity && city.state?.code === selectedStateCode)
        : undefined;

      await updateProfile({
        state: selectedStateCode,
        city: selectedCity || '',
      });

      if (cityRecord && selectedCity) {
        await setSelectedLocation({
          id: cityRecord._id,
          city: cityRecord.name,
          state: selectedStateCode,
          label: cityRecord.label,
        });
      }

      router.replace(ROUTES.TABS.ROOT as any);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save location. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="light-content" />
      <AppHeader title="Your location" variant="primary" showBack={false} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <MaterialIcons name="location-on" size={32} color={AppTheme.primary} />
          </View>
          <Text style={styles.title}>Where are you located?</Text>
          <Text style={styles.subtitle}>
            Select your state to personalize offers. City is optional — you can add it later.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Pressable style={styles.field} onPress={() => setShowStateModal(true)}>
            <MaterialIcons name="map" size={20} color={AppTheme.primary} />
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>
                State <Text style={styles.required}>*</Text>
              </Text>
              <Text
                style={[styles.fieldValue, !selectedStateCode && styles.fieldPlaceholder]}>
                {stateDisplay}
              </Text>
            </View>
            <MaterialIcons name="keyboard-arrow-down" size={24} color={AppTheme.textMuted} />
          </Pressable>

          <Pressable
            style={[styles.field, !selectedStateCode && styles.fieldDisabled]}
            onPress={() => {
              if (!selectedStateCode) {
                Alert.alert('Select state first', 'Please choose your state before selecting a city.');
                return;
              }
              setShowCityModal(true);
            }}>
            <MaterialIcons name="location-city" size={20} color={AppTheme.primary} />
            <View style={styles.fieldText}>
              <Text style={styles.fieldLabel}>City (optional)</Text>
              <Text style={[styles.fieldValue, !selectedCity && styles.fieldPlaceholder]}>
                {selectedCity || (selectedStateCode ? 'Select city (optional)' : 'Select state first')}
              </Text>
            </View>
            <MaterialIcons name="keyboard-arrow-down" size={24} color={AppTheme.textMuted} />
          </Pressable>

          {selectedCity ? (
            <Pressable onPress={() => setSelectedCity('')} style={styles.clearCity}>
              <Text style={styles.clearCityText}>Clear city selection</Text>
            </Pressable>
          ) : null}
        </View>

        <AppButton
          label={isSaving ? 'Saving...' : 'Continue'}
          onPress={handleContinue}
          disabled={!selectedStateCode || isSaving || isLoadingLocations}
          loading={isSaving}
          size="large"
        />
      </ScrollView>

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
    paddingTop: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: '800',
    color: AppTheme.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  formCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppTheme.border,
    padding: 16,
    gap: 14,
    marginBottom: 24,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.surfaceMuted,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  fieldDisabled: {
    opacity: 0.7,
  },
  fieldText: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
    marginBottom: 2,
  },
  required: {
    color: AppTheme.error,
  },
  fieldValue: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.text,
  },
  fieldPlaceholder: {
    color: AppTheme.textMuted,
    fontWeight: '500',
  },
  clearCity: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  clearCityText: {
    fontSize: Typography.sm,
    color: AppTheme.primary,
    fontWeight: '600',
  },
});
