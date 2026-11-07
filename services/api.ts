import axios, { AxiosError } from 'axios';
import storage from '../utils/storage';
import { forceSessionExpired } from '../utils/session';

const API_URL = 'https://offer-backend-arc3.onrender.com/api';
// const API_URL = 'http://10.160.73.203:5002/api';
// const API_URL = 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

type RefreshResult = {
    token: string;
    refreshToken: string;
};

let refreshPromise: Promise<RefreshResult | null> | null = null;

const isPublicAuthRoute = (url: string) =>
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/change-password') ||
    url.includes('/auth/refresh');

export async function refreshAccessToken(): Promise<RefreshResult | null> {
    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = (async () => {
        try {
            const refreshToken = await storage.getItem('refreshToken');
            if (!refreshToken) {
                await forceSessionExpired();
                return null;
            }

            const response = await axios.post(`${API_URL}/auth/refresh`, {
                refreshToken,
            });

            const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;

            await storage.setItem('accessToken', newAccessToken);
            await storage.setItem('refreshToken', newRefreshToken);

            return {
                token: newAccessToken,
                refreshToken: newRefreshToken,
            };
        } catch (error) {
            const axiosError = error as AxiosError;
            const status = axiosError.response?.status;

            // Only force logout when the server rejects the refresh token
            if (status === 401 || status === 403) {
                await forceSessionExpired();
            }

            return null;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

api.interceptors.request.use(
    async (config) => {
        const requestUrl = config.url || '';

        if (!isPublicAuthRoute(requestUrl)) {
            const token = await storage.getItem('accessToken');

            if (token) {
                config.headers = config.headers || {};
                config.headers.Authorization = `Bearer ${token}`;
            }
        } else {
            delete config.headers?.Authorization;
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
            config.transformRequest = [(data) => data];
            config.timeout = Math.max(config.timeout ?? 0, 120000);
            config.maxBodyLength = Infinity;
            config.maxContentLength = Infinity;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.skipAuthRefresh
        ) {
            const requestUrl = originalRequest.url || '';

            if (isPublicAuthRoute(requestUrl)) {
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            const refreshed = await refreshAccessToken();
            if (refreshed) {
                originalRequest.headers.Authorization = `Bearer ${refreshed.token}`;
                return api(originalRequest);
            }

            // Auth failure already handled inside refreshAccessToken
            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);

export default api;
export { API_URL };
