import api from './api';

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
}

const couponService = {
    async getAllCoupons(businessId?: string): Promise<Coupon[]> {
        const response = await api.get('/coupons', { params: { businessId } });
        return response.data;
    },

    async getBusinessCoupons(businessId: string): Promise<Coupon[]> {
        const response = await api.get('/coupons/business', { params: { businessId } });
        return response.data;
    },

    async createCoupon(data: Omit<Coupon, '_id' | 'isActive'>): Promise<Coupon> {
        const response = await api.post('/coupons', data);
        return response.data;
    },

    async updateCoupon(id: string, data: Partial<Coupon>): Promise<Coupon> {
        const response = await api.patch(`/coupons/${id}`, data);
        return response.data;
    },

    async deleteCoupon(id: string): Promise<void> {
        await api.delete(`/coupons/${id}`);
    }
};

export default couponService;
