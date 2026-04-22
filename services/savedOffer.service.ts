import api from './api';
import { Coupon } from './coupon.service';

const savedOfferService = {
    async getMySavedOffers(): Promise<Coupon[]> {
        const response = await api.get('/saved-offers/my-saves');
        return response.data;
    },

    async toggleSave(offerId: string): Promise<{ message: string; isSaved: boolean }> {
        const response = await api.post('/saved-offers/toggle', { offerId });
        return response.data;
    }
};

export default savedOfferService;
