import api, { refreshAccessToken } from './api';
import storage from '../utils/storage';
import { isLocalImageUri } from '../utils/imageUpload';
import { uploadImageFile } from '../utils/uploadImageFile';
import { forceSessionExpired } from '../utils/session';

export interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: 'user' | 'admin';
    avatar?: string;
    city?: string;
    state?: string;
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
    city?: string;
    state?: string;
}

const persistUser = async (data: Partial<User>) => {
    const storedUser = await storage.getItem('user');
    if (storedUser) {
        const user = JSON.parse(storedUser);
        await storage.setItem('user', JSON.stringify({ ...user, ...data }));
    }
};

const authService = {

    async login(email: string, password?: string): Promise<AuthResponse> {
        await storage.deleteItem('accessToken');
        await storage.deleteItem('refreshToken');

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
                city: data.city,
                state: data.state,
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
                city: data.city,
                state: data.state,
            })
        );

        return data;
    },

    async getMe(): Promise<User> {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async updateProfile(updates: {
        name?: string;
        phone?: string;
        avatar?: string;
        city?: string;
        state?: string;
    }): Promise<User> {
        const hasLocalAvatar = isLocalImageUri(updates.avatar);
        const profileFields = {
            name: updates.name,
            phone: updates.phone,
            city: updates.city,
            state: updates.state,
        };

        let data: User;

        if (hasLocalAvatar && updates.avatar) {
            data = await uploadImageFile('/auth/avatar', 'avatar', updates.avatar, 'avatar.jpg');

            if (updates.name || updates.phone || updates.city !== undefined || updates.state !== undefined) {
                const response = await api.patch('/auth/update', profileFields);
                data = {
                    ...data,
                    ...response.data,
                };
            }
        } else {
            const response = await api.patch('/auth/update', profileFields);
            data = response.data;
        }

        await persistUser(data);
        return data;
    },

    async changePassword(currentPassword: string, newPassword: string) {
        const response = await api.patch(
            '/auth/change-password',
            { currentPassword, newPassword },
            { skipAuthRefresh: true } as any
        );
        return response.data;
    },

    async logout() {
        await storage.clearAuth();
    },

    async restoreSession(): Promise<User | null> {
        try {
            const [storedUser, accessToken, refreshToken] = await Promise.all([
                storage.getItem('user'),
                storage.getItem('accessToken'),
                storage.getItem('refreshToken'),
            ]);

            if (!storedUser) {
                return null;
            }

            if (!accessToken && !refreshToken) {
                await storage.deleteItem('user');
                return null;
            }

            const parsedUser: User = JSON.parse(storedUser);

            try {
                // Prefer refreshing when access token is missing but refresh token exists
                if (!accessToken && refreshToken) {
                    const refreshed = await refreshAccessToken();
                    if (!refreshed) {
                        // Keep local session if refresh failed due to network; only clear on hard auth failure
                        return parsedUser;
                    }
                }

                const me = await this.getMe();
                const user = { ...parsedUser, ...me };
                await storage.setItem('user', JSON.stringify(user));
                return user;
            } catch (error) {
                const axiosError = error as { response?: { status?: number } };

                // Offline / server down — keep existing session so user stays logged in
                if (!axiosError.response) {
                    return parsedUser;
                }

                if (axiosError.response.status === 401 && refreshToken) {
                    const refreshed = await refreshAccessToken();
                    if (refreshed) {
                        try {
                            const me = await this.getMe();
                            const user = { ...parsedUser, ...me };
                            await storage.setItem('user', JSON.stringify(user));
                            return user;
                        } catch {
                            // Refresh worked; keep local user even if /me fails temporarily
                            return parsedUser;
                        }
                    }

                    // Refresh token invalid/expired — force re-login
                    await forceSessionExpired();
                    return null;
                }

                // Other API errors: keep session (don't force logout)
                return parsedUser;
            }
        } catch {
            return null;
        }
    },
};

export default authService;
