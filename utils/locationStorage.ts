import { AppLocation, DEFAULT_LOCATION, FALLBACK_LOCATIONS } from '@/constants/locations';
import storage from './storage';

const SELECTED_LOCATION_KEY = 'selectedLocation';

export async function getSelectedLocation(): Promise<AppLocation> {
  try {
    const stored = await storage.getItem(SELECTED_LOCATION_KEY);
    if (!stored) return DEFAULT_LOCATION;

    const parsed = JSON.parse(stored) as AppLocation;
    if (parsed?.label && parsed?.city && parsed?.state && parsed?.id) {
      return parsed;
    }

    const fallback = FALLBACK_LOCATIONS.find((location) => location.id === stored);
    return fallback || DEFAULT_LOCATION;
  } catch {
    return DEFAULT_LOCATION;
  }
}

export async function setSelectedLocation(location: AppLocation): Promise<void> {
  await storage.setItem(SELECTED_LOCATION_KEY, JSON.stringify(location));
}
