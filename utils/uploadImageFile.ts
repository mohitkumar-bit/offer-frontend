import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { API_URL, refreshAccessToken } from '../services/api';
import storage from './storage';
import { appendImageToFormData, resolveImageForUpload } from './imageUpload';
import { forceSessionExpired } from './session';

type UploadError = Error & {
  response?: {
    status: number;
    data?: { message?: string };
  };
};

function createUploadError(status: number, message?: string): UploadError {
  const error = new Error(message || 'Image upload failed') as UploadError;
  error.response = { status, data: { message } };
  return error;
}

function parseUploadBody(body: string) {
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch {
    return { message: body };
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await storage.getItem('accessToken');
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function uploadOnce(
  path: string,
  fieldName: string,
  uploadFile: { uri: string; type: string; name: string }
) {
  const url = `${API_URL}${path}`;
  const headers = await getAuthHeaders();

  if (Platform.OS === 'web') {
    const formData = new FormData();
    appendImageToFormData(formData, fieldName, uploadFile);

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const text = await response.text();
    const data = parseUploadBody(text);

    if (!response.ok) {
      throw createUploadError(response.status, data.message);
    }

    return data;
  }

  const result = await FileSystem.uploadAsync(url, uploadFile.uri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName,
    mimeType: uploadFile.type,
    headers,
  });

  const data = parseUploadBody(result.body);

  if (result.status >= 400) {
    throw createUploadError(result.status, data.message);
  }

  return data;
}

export async function uploadImageFile(
  path: string,
  fieldName: string,
  imageUri: string,
  fallbackName = 'upload.jpg'
) {
  const uploadFile = await resolveImageForUpload(imageUri, fallbackName);

  try {
    return await uploadOnce(path, fieldName, uploadFile);
  } catch (error) {
    const uploadError = error as UploadError;
    if (uploadError.response?.status !== 401) {
      throw error;
    }

    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      await forceSessionExpired();
      throw createUploadError(401, 'Session expired. Please log in again.');
    }

    try {
      return await uploadOnce(path, fieldName, uploadFile);
    } catch (retryError) {
      const retryUploadError = retryError as UploadError;
      if (retryUploadError.response?.status === 401) {
        await forceSessionExpired();
      }
      throw retryError;
    }
  }
}
