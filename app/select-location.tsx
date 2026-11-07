import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/ui/AppHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { AppTheme, Typography } from '@/constants/theme';
import { AppLocation, DEFAULT_LOCATION, FALLBACK_LOCATIONS, mapApiCitiesToLocations } from '@/constants/locations';
import { useAuth } from '@/context/AuthContext';
import locationService from '@/services/location.service';
import { getSelectedLocation, setSelectedLocation } from '@/utils/locationStorage';

export default function SelectLocationScreen() {
  const router = useRouter();
  const { updateProfile } = useAuth();
  const scrollBottom = useScrollBottomPadding();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [locations, setLocations] = React.useState<AppLocation[]>(FALLBACK_LOCATIONS);
  const [selectedId, setSelectedId] = React.useState(DEFAULT_LOCATION.id);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    const loadLocations = async () => {
      try {
        const [storedLocation, apiCities] = await Promise.all([
          getSelectedLocation(),
          locationService.getCities(),
        ]);

        setSelectedId(storedLocation.id);

        if (apiCities.length > 0) {
          setLocations(mapApiCitiesToLocations(apiCities));
        }
      } catch (error) {
        console.warn('Failed to load locations from API, using fallback list:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLocations();
  }, []);

  const filteredLocations = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return locations;

    return locations.filter(
      (location) =>
        location.label.toLowerCase().includes(query) ||
        location.city.toLowerCase().includes(query) ||
        location.state.toLowerCase().includes(query)
    );
  }, [locations, searchQuery]);

  const handleSelect = async (location: AppLocation) => {
    if (isSaving) return;

    setSelectedId(location.id);
    setIsSaving(true);

    try {
      await setSelectedLocation(location);
      await updateProfile({ city: location.city, state: location.state });
      router.back();
    } catch (error) {
      console.warn('Failed to save location to profile:', error);
      router.back();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeScreen style={styles.container} withHeader>
      <StatusBar barStyle="light-content" />
      <AppHeader title="Select Location" variant="primary" extended />

      <SearchBar
        placeholder="Search city or state"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        showMic={false}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Available locations</Text>

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={AppTheme.primary} />
            <Text style={styles.loadingText}>Loading locations...</Text>
          </View>
        ) : filteredLocations.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="location-off" size={40} color={AppTheme.primary} />
            <Text style={styles.emptyTitle}>No locations found</Text>
            <Text style={styles.emptyText}>Try searching with another city or state name</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filteredLocations.map((location) => {
              const isSelected = selectedId === location.id;

              return (
                <Pressable
                  key={location.id}
                  style={[styles.locationRow, isSelected && styles.locationRowSelected]}
                  onPress={() => handleSelect(location)}>
                  <View style={[styles.iconWrap, isSelected && styles.iconWrapSelected]}>
                    <MaterialIcons
                      name="location-on"
                      size={20}
                      color={isSelected ? AppTheme.primary : AppTheme.textMuted}
                    />
                  </View>
                  <View style={styles.locationText}>
                    <Text style={styles.cityText}>{location.city}</Text>
                    <Text style={styles.stateText}>{location.state}</Text>
                  </View>
                  {isSelected ? (
                    <MaterialIcons name="check-circle" size={22} color={AppTheme.primary} />
                  ) : (
                    <MaterialIcons name="chevron-right" size={22} color={AppTheme.textMuted} />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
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
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
  },
  list: {
    gap: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  locationRowSelected: {
    borderColor: AppTheme.primary,
    backgroundColor: AppTheme.primarySoft,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: AppTheme.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: AppTheme.surface,
  },
  locationText: {
    flex: 1,
  },
  cityText: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  stateText: {
    marginTop: 2,
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
  },
  emptyText: {
    marginTop: 6,
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
