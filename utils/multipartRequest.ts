import { API_URL, refreshAccessToken } from '../services/api';
import storage from './storage';
import { appendImageToFormData, resolveImageForUpload } from './imageUpload';
import { forceSessionExpired } from './session';

type ApiError = Error & {
    response?: {
        status: number;
        data?: { message?: string };
    };
};

async function parseResponse(response: Response) {
    const text = await response.text();
    let data: { message?: string } = {};

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text };
        }
    }

    if (!response.ok) {
        const error = new Error(data.message || 'Request failed') as ApiError;
        error.response = { status: response.status, data };
        throw error;
    }

    return data;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
    const token = await storage.getItem('accessToken');
    return {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function sendMultipart(
    method: 'POST' | 'PATCH',
    path: string,
    fields: Record<string, string>,
    file?: { uri: string; fieldName?: string }
) {
    const formData = new FormData();

    Object.entries(fields).forEach(([key, value]) => {
        if (value) formData.append(key, value);
    });

    if (file?.uri) {
        const uploadFile = await resolveImageForUpload(file.uri);
        appendImageToFormData(formData, file.fieldName ?? 'thumbnail', uploadFile);
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: await getAuthHeaders(),
        body: formData,
    });

    return parseResponse(response);
}

async function withAuthRetry(
    method: 'POST' | 'PATCH',
    path: string,
    fields: Record<string, string>,
    file?: { uri: string; fieldName?: string }
) {
    try {
        return await sendMultipart(method, path, fields, file);
    } catch (error) {
        const apiError = error as ApiError;
        if (apiError.response?.status !== 401) {
            throw error;
        }

        const refreshed = await refreshAccessToken();
        if (!refreshed) {
            await forceSessionExpired();
            throw error;
        }

        try {
            return await sendMultipart(method, path, fields, file);
        } catch (retryError) {
            const retryApiError = retryError as ApiError;
            if (retryApiError.response?.status === 401) {
                await forceSessionExpired();
            }
            throw retryError;
        }
    }
}

export async function postMultipart(
    path: string,
    fields: Record<string, string>,
    file?: { uri: string; fieldName?: string }
) {
    return withAuthRetry('POST', path, fields, file);
}

export async function patchMultipart(
    path: string,
    fields: Record<string, string>,
    file?: { uri: string; fieldName?: string }
) {
    return withAuthRetry('PATCH', path, fields, file);
}
