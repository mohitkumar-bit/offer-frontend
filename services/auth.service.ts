import api from './api';
import storage from '../utils/storage';

export interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: 'user' | 'admin';
    avatar?: string;
}

export interface AuthResponse {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    token: string;
    refreshToken: string;
    avatar?: string;
}

const authService = {

    async login(email: string, password?: string): Promise<AuthResponse> {
        const response = await api.post('/auth/login', { email, password });
        const data = response.data;

        await storage.setItem('accessToken', data.token);
        await storage.setItem('refreshToken', data.refreshToken);

        await storage.setItem(
            'user',
            JSON.stringify({
                _id: data._id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                role: data.role,
                avatar: data.avatar,
            })
        );

        return data;
    },

    async register(
        name: string,
        email: string,
        phone: string,
        password?: string
    ): Promise<AuthResponse> {

        const response = await api.post('/auth/register', {
            name,
            email,
            phone,
            password,
        });

        const data = response.data;

        await storage.setItem('accessToken', data.token);
        await storage.setItem('refreshToken', data.refreshToken);

        await storage.setItem(
            'user',
            JSON.stringify({
                _id: data._id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                role: data.role,
                avatar: data.avatar,
            })
        );

        return data;
    },

    async getMe(): Promise<User> {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async updateProfile(updates: any): Promise<User> {
        let payload = updates;

        // If it's a new local image, use FormData
        if (updates.avatar && updates.avatar.startsWith('file://')) {
            payload = new FormData();
            if (updates.name) payload.append('name', updates.name);
            if (updates.phone) payload.append('phone', updates.phone);

            const uri = updates.avatar;
            const filename = uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename || '');
            const type = match ? `image/${match[1]}` : `image`;

            payload.append('avatar', {
                uri,
                name: filename,
                type,
            } as any);
        }

        const response = await api.patch('/auth/update', payload, {
            headers: payload instanceof FormData ? {
                'Content-Type': 'multipart/form-data',
            } : {},
        });
        const data = response.data;

        // Update stored user
        const storedUser = await storage.getItem('user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            await storage.setItem('user', JSON.stringify({ ...user, ...data }));
        }

        return data;
    },

    async logout() {
        await storage.clearAuth();
    }
};

export default authService;