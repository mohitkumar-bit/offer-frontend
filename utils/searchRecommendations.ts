import { Coupon } from '@/services/coupon.service';
import { Business } from '@/services/business.service';
import { isOfferExpired } from './offerFilters';

export type SearchSuggestion =
  | { type: 'category'; label: string; value: string }
  | { type: 'offer'; label: string; subtitle?: string; id: string }
  | { type: 'shop'; label: string; id: string }
  | { type: 'query'; label: string; value: string };

const getBusinessName = (offer: Coupon) => {
  if (typeof offer.businessId === 'object' && offer.businessId?.shopName) {
    return offer.businessId.shopName;
  }
  return '';
};

const getDiscountValue = (discount: string) => {
  const match = discount.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
};

export function getDefaultRecommendations(
  coupons: Coupon[],
  businesses: Business[],
  categories: string[]
): SearchSuggestion[] {
  const suggestions: SearchSuggestion[] = [];

  categories.slice(0, 5).forEach((category) => {
    suggestions.push({ type: 'category', label: category, value: category });
  });

  const topOffers = coupons
    .filter((offer) => !isOfferExpired(offer.expiryDate))
    .sort((a, b) => getDiscountValue(b.discount) - getDiscountValue(a.discount))
    .slice(0, 4);

  topOffers.forEach((offer) => {
    suggestions.push({
      type: 'offer',
      id: offer._id,
      label: offer.title,
      subtitle: `${offer.discount} · ${getBusinessName(offer) || offer.category}`,
    });
  });

  businesses.slice(0, 4).forEach((shop) => {
    suggestions.push({
      type: 'shop',
      id: shop._id,
      label: shop.shopName,
    });
  });

  return suggestions;
}

export function getSearchSuggestions(
  query: string,
  coupons: Coupon[],
  businesses: Business[],
  categories: string[]
): SearchSuggestion[] {
  const term = query.trim().toLowerCase();
  if (!term) {
    return getDefaultRecommendations(coupons, businesses, categories);
  }

  const suggestions: SearchSuggestion[] = [];
  const seen = new Set<string>();

  categories
    .filter((category) => category.toLowerCase().includes(term))
    .slice(0, 3)
    .forEach((category) => {
      const key = `category:${category}`;
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push({ type: 'category', label: category, value: category });
      }
    });

  coupons
    .filter(
      (offer) =>
        !isOfferExpired(offer.expiryDate) &&
        (offer.title.toLowerCase().includes(term) ||
          offer.detail?.toLowerCase().includes(term) ||
          offer.category?.toLowerCase().includes(term) ||
          offer.discount?.toLowerCase().includes(term) ||
          getBusinessName(offer).toLowerCase().includes(term))
    )
    .slice(0, 5)
    .forEach((offer) => {
      const key = `offer:${offer._id}`;
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push({
          type: 'offer',
          id: offer._id,
          label: offer.title,
          subtitle: `${offer.discount} · ${getBusinessName(offer) || offer.category}`,
        });
      }
    });

  businesses
    .filter(
      (shop) =>
        shop.shopName.toLowerCase().includes(term) ||
        shop.businessType?.toLowerCase().includes(term) ||
        shop.location?.toLowerCase().includes(term)
    )
    .slice(0, 4)
    .forEach((shop) => {
      const key = `shop:${shop._id}`;
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push({ type: 'shop', id: shop._id, label: shop.shopName });
      }
    });

  if (suggestions.length === 0) {
    suggestions.push({ type: 'query', label: `Search for "${query.trim()}"`, value: query.trim() });
  }

  return suggestions;
}
