import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export type UploadFile = {
    uri: string;
    name: string;
    type: string;
    webBlob?: Blob;
};

function guessMimeType(name: string, uri: string): string {
    const source = `${name} ${uri}`.toLowerCase();

    if (source.includes('.png') || source.includes('png')) return 'image/png';
    if (source.includes('.webp') || source.includes('webp')) return 'image/webp';
    if (source.includes('.heic') || source.includes('heic')) return 'image/heic';
    if (source.includes('.heif') || source.includes('heif')) return 'image/heif';

    return 'image/jpeg';
}

function guessFileName(uri: string, fallbackName: string): string {
    const extension = guessMimeType(fallbackName, uri).split('/')[1] || 'jpg';
    const baseName = fallbackName.includes('.') ? fallbackName.split('.')[0] : fallbackName;
    return `${baseName}.${extension === 'jpeg' ? 'jpg' : extension}`;
}

export function normalizeImageUri(value: unknown): string | null {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (!trimmed || trimmed === '[object Object]') return null;
        return trimmed;
    }

    if (Array.isArray(value)) {
        return normalizeImageUri(value[0]);
    }

    if (value && typeof value === 'object') {
        const record = value as { uri?: unknown; url?: unknown; path?: unknown };
        return (
            normalizeImageUri(record.uri) ||
            normalizeImageUri(record.url) ||
            normalizeImageUri(record.path)
        );
    }

    return null;
}

export function isRemoteImageUri(uri?: string | null): boolean {
    const normalized = normalizeImageUri(uri);
    if (!normalized) return false;
    const lower = normalized.toLowerCase();
    return lower.startsWith('http://') || lower.startsWith('https://');
}

export function isLocalImageUri(uri?: string | null): boolean {
    const normalized = normalizeImageUri(uri);
    if (!normalized) return false;

    const lower = normalized.toLowerCase();
    if (lower.startsWith('http://') || lower.startsWith('https://')) return false;

    return (
        lower.startsWith('file://') ||
        lower.startsWith('content://') ||
        lower.startsWith('blob:') ||
        lower.startsWith('data:') ||
        lower.startsWith('ph://') ||
        lower.startsWith('assets-library://')
    );
}

export async function resolveImageForUpload(
    uri: string,
    fallbackName = 'avatar.jpg'
): Promise<UploadFile> {
    const normalizedUri = normalizeImageUri(uri);
    if (!normalizedUri) {
        throw new Error('Invalid image selected. Please choose the image again.');
    }

    if (!isLocalImageUri(normalizedUri) && !isRemoteImageUri(normalizedUri)) {
        throw new Error('Unsupported image URI. Please choose the image again.');
    }

    if (Platform.OS === 'web') {
        const response = await fetch(normalizedUri);
        const blob = await response.blob();
        return {
            uri: normalizedUri,
            name: fallbackName,
            type: blob.type || guessMimeType(fallbackName, normalizedUri),
            webBlob: blob,
        };
    }

    const mimeType = guessMimeType(fallbackName, normalizedUri);
    const fileName = guessFileName(normalizedUri, fallbackName);
    let uploadUri = normalizedUri;

    const shouldCopyToCache =
        normalizedUri.startsWith('content://') ||
        normalizedUri.startsWith('ph://') ||
        normalizedUri.startsWith('assets-library://') ||
        normalizedUri.startsWith('file://');

    if (shouldCopyToCache && FileSystem.cacheDirectory) {
        const extension = fileName.split('.').pop() || 'jpg';
        const dest = `${FileSystem.cacheDirectory}upload-${Date.now()}.${extension}`;

        try {
            await FileSystem.copyAsync({ from: normalizedUri, to: dest });
            uploadUri = dest;
        } catch (error) {
            console.warn('Failed to copy image to cache, using original URI:', error);
        }
    }

    return {
        uri: uploadUri,
        name: fileName,
        type: mimeType,
    };
}

export function appendImageToFormData(
    formData: FormData,
    fieldName: string,
    file: UploadFile
) {
    if (file.webBlob) {
        formData.append(fieldName, file.webBlob, file.name);
        return;
    }

    formData.append(fieldName, {
        uri: file.uri,
        name: file.name,
        type: file.type,
    } as unknown as Blob);
}
