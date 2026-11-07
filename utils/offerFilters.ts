import { Coupon } from '@/services/coupon.service';

export type OfferSort = 'newest' | 'discount';

export type OfferFilterOptions = {
    search?: string;
    category?: string;
    sort?: OfferSort;
    includeExpired?: boolean;
};

/**
 * Checks whether an offer has passed its expiry date.
 * - Handles Date objects, ISO strings, timestamps, and YYYY-MM-DD date strings.
 * - For date-only strings (e.g. "2026-11-06"), expires at the end of that day (23:59:59.999).
 */
export function isOfferExpired(expiryDate?: Date | string | number | null): boolean {
    if (!expiryDate) return false;

    if (expiryDate instanceof Date) {
        if (Number.isNaN(expiryDate.getTime())) return false;
        return expiryDate.getTime() < Date.now();
    }

    if (typeof expiryDate === 'number') {
        if (Number.isNaN(expiryDate)) return false;
        return expiryDate < Date.now();
    }

    if (typeof expiryDate === 'string') {
        const trimmed = expiryDate.trim();
        if (!trimmed) return false;

        // If numeric timestamp string
        if (/^\d{10,13}$/.test(trimmed)) {
            const ts = Number(trimmed);
            return ts < Date.now();
        }

        // If YYYY-MM-DD format (no time), valid until end of that day
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
            const [y, m, d] = trimmed.split('-').map(Number);
            const endOfDay = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
            return endOfDay < Date.now();
        }

        const parsed = new Date(trimmed).getTime();
        if (Number.isNaN(parsed)) return false;

        return parsed < Date.now();
    }

    return false;
}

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

export function filterOffers(offers: Coupon[], options: OfferFilterOptions = {}): Coupon[] {
    const search = options.search?.trim().toLowerCase();
    let result = [...offers];

    // Exclude expired offers by default
    if (!options.includeExpired) {
        result = result.filter((offer) => !isOfferExpired(offer.expiryDate));
    }

    if (options.category) {
        result = result.filter((offer) => offer.category === options.category);
    }

    if (search) {
        result = result.filter((offer) => {
            const businessName = getBusinessName(offer).toLowerCase();
            return (
                offer.title.toLowerCase().includes(search) ||
                offer.detail?.toLowerCase().includes(search) ||
                offer.category?.toLowerCase().includes(search) ||
                offer.discount?.toLowerCase().includes(search) ||
                businessName.includes(search)
            );
        });
    }

    if (options.sort === 'discount') {
        result.sort((a, b) => getDiscountValue(b.discount) - getDiscountValue(a.discount));
    } else {
        result.sort((a, b) => {
            const aTime = new Date((a as Coupon & { updatedAt?: string }).updatedAt || 0).getTime();
            const bTime = new Date((b as Coupon & { updatedAt?: string }).updatedAt || 0).getTime();
            return bTime - aTime;
        });
    }

    return result;
}
