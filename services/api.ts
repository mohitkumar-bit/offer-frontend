import axios from 'axios';
import { DeviceEventEmitter } from 'react-native';
import storage from '../utils/storage';

const API_URL = 'https://offer-backend-xgft.onrender.com/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach access token
api.interceptors.request.use(
    async (config) => {
        const token = await storage.getItem('accessToken');

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Refresh token logic
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {

            originalRequest._retry = true;

            try {
                const refreshToken = await storage.getItem('refreshToken');
                if (!refreshToken) throw new Error('No refresh token');

                const response = await axios.post(`${API_URL}/auth/refresh`, {
                    refreshToken,
                });

                const {
                    token: newAccessToken,
                    refreshToken: newRefreshToken,
                } = response.data;

                await storage.setItem('accessToken', newAccessToken);
                await storage.setItem('refreshToken', newRefreshToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                return api(originalRequest);

            } catch (refreshError) {

                await storage.clearAuth();
                DeviceEventEmitter.emit('unauthorized');

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;