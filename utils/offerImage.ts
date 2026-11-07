export const DEFAULT_OFFER_IMAGE =
  'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop';

export function getOfferImageUri(image?: string | null) {
  if (!image || !String(image).trim()) {
    return DEFAULT_OFFER_IMAGE;
  }

  const trimmed = String(image).trim();

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  if (trimmed.includes('cloudinary.com')) {
    return `https://${trimmed.replace(/^\/+/, '')}`;
  }

  return DEFAULT_OFFER_IMAGE;
}
