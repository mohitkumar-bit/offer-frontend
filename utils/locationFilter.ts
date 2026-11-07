export type LocationFilterParams = {
  state?: string;
  city?: string;
};

export function getLocationFilterParams(
  user?: { state?: string; city?: string } | null
): LocationFilterParams {
  const params: LocationFilterParams = {};

  if (user?.state?.trim()) {
    params.state = user.state.trim().toUpperCase();
  }

  if (user?.city?.trim()) {
    params.city = user.city.trim();
  }

  return params;
}

export function getLocationFilterLabel(params: LocationFilterParams): string {
  if (params.city && params.state) {
    return `${params.city}, ${params.state}`;
  }
  if (params.state) {
    return params.state;
  }
  return 'All locations';
}
