import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppHeader } from '@/components/ui/AppHeader';
import { SearchableSelectModal, SelectOption } from '@/components/ui/SearchableSelectModal';
import { AppTheme, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { isLocalImageUri } from '@/utils/imageUpload';
import locationService, { ApiCityLocation, ApiStateLocation } from '@/services/location.service';
import { setSelectedLocation } from '@/utils/locationStorage';
import { isAuthError } from '@/utils/session';

export default function ProfileAccountScreen() {
  const router = useRouter();
  const scrollBottom = useScrollBottomPadding();
  const { user, updateProfile, changePassword } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [newAvatarUri, setNewAvatarUri] = useState<string | null>(null);
  const [selectedStateCode, setSelectedStateCode] = useState(user?.state || '');
  const [selectedCity, setSelectedCity] = useState(user?.city || '');
  const [states, setStates] = useState<ApiStateLocation[]>([]);
  const [cities, setCities] = useState<ApiCityLocation[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [showStateModal, setShowStateModal] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setAvatar(user?.avatar || '');
    setSelectedStateCode(user?.state || '');
    setSelectedCity(user?.city || '');
  }, [user?.name, user?.phone, user?.avatar, user?.state, user?.city]);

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
    : selectedStateCode || 'Select state';

  const clearPasswordError = () => {
    if (passwordError) setPasswordError('');
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow photo library access to update your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setNewAvatarUri(result.assets[0].uri);
      setAvatar(result.assets[0].uri);
    }
  };

  const saveLocation = async (updates: { state: string; city: string }, cityRecord?: ApiCityLocation) => {
    setIsSavingLocation(true);
    try {
      await updateProfile(updates);

      if (updates.city && updates.state) {
        await setSelectedLocation({
          id: cityRecord?._id || `${updates.city}-${updates.state}`.toLowerCase(),
          city: updates.city,
          state: updates.state,
          label: cityRecord?.label || `${updates.city}, ${updates.state}`,
        });
      }
    } catch (error: any) {
      if (isAuthError(error)) throw error;
      Alert.alert('Error', error.response?.data?.message || 'Failed to save location');
      throw error;
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleStateSelect = async (option: SelectOption) => {
    const nextStateCode = option.id;
    const cityStillValid = cities.some(
      (city) => city.name === selectedCity && city.state?.code === nextStateCode
    );

    setSelectedStateCode(nextStateCode);
    if (!cityStillValid) {
      setSelectedCity('');
    }
    setShowStateModal(false);

    try {
      await saveLocation({
        state: nextStateCode,
        city: cityStillValid ? selectedCity : '',
      });
    } catch {
      setSelectedStateCode(user?.state || '');
      setSelectedCity(user?.city || '');
    }
  };

  const handleCitySelect = async (option: SelectOption) => {
    const cityRecord = cities.find((city) => city._id === option.id);
    if (!cityRecord?.state?.code) return;

    setSelectedCity(cityRecord.name);
    setSelectedStateCode(cityRecord.state.code);
    setShowCityModal(false);

    try {
      await saveLocation(
        { city: cityRecord.name, state: cityRecord.state.code },
        cityRecord
      );
    } catch {
      setSelectedStateCode(user?.state || '');
      setSelectedCity(user?.city || '');
    }
  };

  const openCityModal = () => {
    if (!selectedStateCode) {
      Alert.alert('Select state first', 'Please choose a state before selecting a city.');
      return;
    }
    setShowCityModal(true);
  };

  const validatePasswordChange = () => {
    const wantsPasswordChange = oldPassword || newPassword || confirmPassword;

    if (!wantsPasswordChange) {
      return true;
    }

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields');
      return false;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return false;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return false;
    }

    if (oldPassword === newPassword) {
      setPasswordError('New password must be different from current password');
      return false;
    }

    setPasswordError('');
    return true;
  };

  const handleSave = async () => {
    if (!validatePasswordChange()) {
      return;
    }

    const wantsPasswordChange = Boolean(oldPassword || newPassword || confirmPassword);

    setIsUpdating(true);
    try {
      if (wantsPasswordChange) {
        await changePassword(oldPassword, newPassword);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }

      const profileUpdates: {
        name: string;
        phone: string;
        avatar?: string;
        city?: string;
        state?: string;
      } = {
        name,
        phone,
        city: selectedCity,
        state: selectedStateCode,
      };

      if (newAvatarUri && isLocalImageUri(newAvatarUri)) {
        profileUpdates.avatar = newAvatarUri;
      }

      const updatedUser = await updateProfile(profileUpdates);
      setAvatar(updatedUser.avatar || avatar);
      setNewAvatarUri(null);

      Alert.alert(
        'Success',
        wantsPasswordChange
          ? 'Profile and password updated successfully'
          : 'Profile updated successfully'
      );
      router.back();
    } catch (error: any) {
      if (isAuthError(error)) return;

      const message = error.response?.data?.message;

      if (
        wantsPasswordChange &&
        (message?.toLowerCase().includes('password') || error.response?.status === 400)
      ) {
        setPasswordError(message || 'Current password is incorrect');
        return;
      }

      Alert.alert('Error', message || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="light-content" />
      <AppHeader title="Account" variant="primary" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.avatarContainer}>
          <Pressable onPress={pickImage}>
            <Image
              key={avatar}
              source={{ uri: avatar || 'https://i.pravatar.cc/150?u=guest' }}
              style={styles.avatar}
              cachePolicy="none"
            />
            <View style={styles.editIconContainer}>
              <MaterialIcons name="camera-alt" size={18} color={AppTheme.textInverse} />
            </View>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Profile details</Text>
        <View style={styles.formCard}>
          <AppTextInput
            variant="filled"
            icon="person-outline"
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
          />
          <AppTextInput
            variant="filled"
            icon="email"
            placeholder="Email"
            value={user?.email}
            editable={false}
          />
          <AppTextInput
            variant="filled"
            icon="phone-android"
            placeholder="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
          <Pressable
            style={styles.locationField}
            onPress={() => setShowStateModal(true)}
            disabled={isSavingLocation}>
            <MaterialIcons name="map" size={20} color={AppTheme.primary} />
            <View style={styles.locationFieldText}>
              <Text style={styles.locationLabel}>State</Text>
              <Text
                style={[
                  styles.locationValue,
                  !selectedStateCode && styles.locationPlaceholder,
                ]}>
                {selectedStateCode ? stateDisplay : 'Select state'}
              </Text>
            </View>
            <MaterialIcons name="keyboard-arrow-down" size={24} color={AppTheme.textMuted} />
          </Pressable>
          <Pressable
            style={[styles.locationField, !selectedStateCode && styles.locationFieldDisabled]}
            onPress={openCityModal}
            disabled={isSavingLocation}>
            <MaterialIcons name="location-city" size={20} color={AppTheme.primary} />
            <View style={styles.locationFieldText}>
              <Text style={styles.locationLabel}>City</Text>
              <Text
                style={[styles.locationValue, !selectedCity && styles.locationPlaceholder]}>
                {selectedCity || (selectedStateCode ? 'Select city' : 'Select state first')}
              </Text>
            </View>
            <MaterialIcons name="keyboard-arrow-down" size={24} color={AppTheme.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Security</Text>
        <View style={styles.formCard}>
          <AppTextInput
            variant="filled"
            icon="lock-outline"
            placeholder="Current Password"
            secureTextEntry
            showPasswordToggle
            autoComplete="password"
            value={oldPassword}
            onChangeText={(text) => {
              setOldPassword(text);
              clearPasswordError();
            }}
          />
          <AppTextInput
            variant="filled"
            icon="lock-outline"
            placeholder="New Password"
            secureTextEntry
            showPasswordToggle
            autoComplete="new-password"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              clearPasswordError();
            }}
          />
          <AppTextInput
            variant="filled"
            icon="lock-outline"
            placeholder="Confirm New Password"
            secureTextEntry
            showPasswordToggle
            autoComplete="new-password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              clearPasswordError();
            }}
          />
          {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
        </View>

        <View style={styles.buttonWrapper}>
          <AppButton
            label={isUpdating ? 'Saving...' : 'Save Changes'}
            onPress={handleSave}
            disabled={isUpdating || isSavingLocation}
            size="large"
          />
        </View>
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
        title="Select City"
        placeholder="Search city..."
        options={cityOptions}
        selectedId={selectedCityId}
        isLoading={isLoadingLocations}
        emptyText={
          selectedStateCode
            ? 'No cities found in this state'
            : 'Select a state first'
        }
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
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AppTheme.surfaceMuted,
    borderWidth: 3,
    borderColor: AppTheme.surface,
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: AppTheme.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: AppTheme.surface,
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
    fontSize: Typography.md,
    fontWeight: '800',
    color: AppTheme.text,
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  formCard: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppTheme.border,
    padding: 16,
    gap: 14,
    marginBottom: 8,
  },
  locationField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.surfaceMuted,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  locationFieldDisabled: {
    opacity: 0.7,
  },
  locationFieldText: {
    flex: 1,
  },
  locationLabel: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
    marginBottom: 2,
  },
  locationValue: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.text,
  },
  locationPlaceholder: {
    color: AppTheme.textMuted,
    fontWeight: '500',
  },
  errorText: {
    fontSize: Typography.sm,
    color: AppTheme.error,
    marginTop: -4,
    marginLeft: 4,
  },
  buttonWrapper: {
    marginTop: 20,
  },
});
