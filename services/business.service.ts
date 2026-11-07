import api from './api';
import { postMultipart, patchMultipart } from '../utils/multipartRequest';

export interface Business {
    _id: string;
    ownerId: string;
    shopName: string;
    ownerName: string;
    phone: string;
    location: string;
    state?: string;
    city?: string;
    address?: string;
    pincode?: string;
    nearby?: string;
    promoCode?: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    businessType: string;
    email: string;
    thumbnail?: string;
}

export type RegisterBusinessInput = {
    shopName: string;
    ownerName: string;
    phone: string;
    state: string;
    city?: string;
    address: string;
    pincode: string;
    nearby?: string;
    businessType: string;
    email: string;
    details?: string;
    imageUri?: string | null;
};

export type UpdateBusinessInput = {
    shopName: string;
    state?: string;
    city?: string;
    address?: string;
    pincode?: string;
    nearby?: string;
    location?: string;
    phone: string;
    email: string;
    businessType: string;
    imageUri?: string | null;
};

const registerBusiness = async (input: RegisterBusinessInput): Promise<Business> => {
    const payload = {
        shopName: input.shopName,
        ownerName: input.ownerName,
        phone: input.phone,
        state: input.state,
        city: input.city || '',
        address: input.address,
        pincode: input.pincode,
        nearby: input.nearby || '',
        businessType: input.businessType,
        email: input.email,
        ...(input.details ? { details: input.details } : {}),
    };

    if (input.imageUri) {
        return postMultipart('/business/register', payload, {
            uri: input.imageUri,
            fieldName: 'thumbnail',
        }) as Promise<Business>;
    }

    const response = await api.post('/business/register', payload);
    return response.data;
};

const getMyBusinesses = async (): Promise<Business[]> => {
    const response = await api.get('/business/me');
    return response.data;
};

const updateBusiness = async (id: string, input: UpdateBusinessInput): Promise<Business> => {
    const payload = {
        shopName: input.shopName,
        phone: input.phone,
        email: input.email,
        businessType: input.businessType,
        ...(input.state !== undefined ? { state: input.state } : {}),
        ...(input.city !== undefined ? { city: input.city } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        ...(input.pincode !== undefined ? { pincode: input.pincode } : {}),
        ...(input.nearby !== undefined ? { nearby: input.nearby } : {}),
        ...(input.location !== undefined ? { location: input.location } : {}),
    };

    if (input.imageUri) {
        return patchMultipart(`/business/${id}`, payload, {
            uri: input.imageUri,
            fieldName: 'thumbnail',
        }) as Promise<Business>;
    }

    const response = await api.patch(`/business/${id}`, payload);
    return response.data;
};

const getAllBusinesses = async (params?: {
    state?: string;
    city?: string;
}): Promise<Business[]> => {
    const response = await api.get('/business', { params });
    return response.data;
};

export default {
    registerBusiness,
    getMyBusinesses,
    updateBusiness,
    getAllBusinesses,
};
