import api from './api';
import { isLocalImageUri, isRemoteImageUri, normalizeImageUri } from '../utils/imageUpload';
import { uploadImageFile } from '../utils/uploadImageFile';

export interface Coupon {
    _id: string;
    businessId: string | any;
    title: string;
    discount: string;
    detail: string;
    location: string;
    category: string;
    image?: string;
    expiryDate?: Date | string;
    isActive: boolean;
    isFeatured?: boolean;
    status?: 'Pending' | 'Approved' | 'Rejected';
}

export type CreateCouponInput = {
    businessId: string;
    title: string;
    discount: string;
    detail?: string;
    category: string;
    location?: string;
    expiryDate?: string;
    imageUri?: string | null;
};

export type UpdateCouponInput = Partial<Omit<Coupon, '_id'>> & {
    imageUri?: string | null;
};

async function uploadOfferImage(imageUri: string): Promise<string> {
    const data = await uploadImageFile('/coupons/upload-image', 'image', imageUri, 'offer.jpg');
    if (!data?.imageUrl) {
        throw new Error('Offer image upload failed. Please try again.');
    }
    return data.imageUrl;
}

const couponService = {
    async getAllCoupons(params?: {
        businessId?: string;
        search?: string;
        category?: string;
        sort?: string;
        state?: string;
        city?: string;
    }): Promise<Coupon[]> {
        const response = await api.get('/coupons', { params });
        return response.data;
    },

    async getFeaturedCoupons(params?: { state?: string; city?: string }): Promise<Coupon[]> {
        const response = await api.get('/coupons/featured', { params });
        return response.data;
    },

    async getBusinessCoupons(businessId: string): Promise<Coupon[]> {
        const response = await api.get('/coupons/business', { params: { businessId } });
        return response.data;
    },

    async createCoupon(data: CreateCouponInput): Promise<Coupon> {
        let imageUrl: string | undefined;
        const imageUri = normalizeImageUri(data.imageUri);

        if (imageUri && isLocalImageUri(imageUri)) {
            imageUrl = await uploadOfferImage(imageUri);
        } else if (imageUri && isRemoteImageUri(imageUri)) {
            imageUrl = imageUri;
        }

        const payload = {
            businessId: data.businessId,
            title: data.title,
            discount: data.discount,
            category: data.category,
            ...(data.detail ? { detail: data.detail } : {}),
            ...(data.location ? { location: data.location } : {}),
            ...(data.expiryDate ? { expiryDate: data.expiryDate } : {}),
            ...(imageUrl ? { image: imageUrl } : {}),
        };

        const response = await api.post('/coupons', payload);
        return response.data;
    },

    async updateCoupon(id: string, data: UpdateCouponInput): Promise<Coupon> {
        const { imageUri, ...rest } = data;
        const normalizedImageUri = normalizeImageUri(imageUri);
        const payload: Record<string, unknown> = { ...rest };

        // Explicit null means user removed the image
        if (imageUri === null) {
            payload.image = '';
        } else if (normalizedImageUri && isLocalImageUri(normalizedImageUri)) {
            payload.image = await uploadOfferImage(normalizedImageUri);
        } else if (normalizedImageUri && isRemoteImageUri(normalizedImageUri)) {
            // Keep existing remote URL — do not re-upload
            payload.image = normalizedImageUri;
        }

        const response = await api.patch(`/coupons/${id}`, payload);
        return response.data;
    },

    async deleteCoupon(id: string): Promise<void> {
        await api.delete(`/coupons/${id}`);
    },
};

export default couponService;
