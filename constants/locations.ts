import { ApiCityLocation } from '@/services/location.service';

export type AppLocation = {
  id: string;
  city: string;
  state: string;
  label: string;
};

export const DEFAULT_LOCATION: AppLocation = {
  id: 'ranchi-jh',
  city: 'Ranchi',
  state: 'JH',
  label: 'Ranchi, JH',
};

export const FALLBACK_LOCATIONS: AppLocation[] = [
  DEFAULT_LOCATION,
  { id: 'jamshedpur-jh', city: 'Jamshedpur', state: 'JH', label: 'Jamshedpur, JH' },
  { id: 'dhanbad-jh', city: 'Dhanbad', state: 'JH', label: 'Dhanbad, JH' },
  { id: 'bokaro-jh', city: 'Bokaro', state: 'JH', label: 'Bokaro, JH' },
];

export function mapApiCityToLocation(city: ApiCityLocation): AppLocation {
  return {
    id: city._id,
    city: city.name,
    state: city.state?.code || '',
    label: city.label,
  };
}

export function mapApiCitiesToLocations(cities: ApiCityLocation[]): AppLocation[] {
  return cities.map(mapApiCityToLocation);
}
