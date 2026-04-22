import api from './api';

export interface Business {
    _id: string;
    ownerId: string;
    shopName: string;
    ownerName: string;
    phone: string;
    location: string;
    promoCode?: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    businessType: string;
    email: string;
    thumbnail?: string;
}

const registerBusiness = async (data: any): Promise<Business> => {
    const response = await api.post('/business/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

const getMyBusinesses = async (): Promise<Business[]> => {
    const response = await api.get('/business/me');
    return response.data;
};

const updateBusiness = async (id: string, data: any): Promise<Business> => {
    const response = await api.patch(`/business/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

const getAllBusinesses = async (): Promise<Business[]> => {
    const response = await api.get('/business');
    return response.data;
};

export default {
    registerBusiness,
    getMyBusinesses,
    updateBusiness,
    getAllBusinesses,
};
