import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const AUTH_KEYS = new Set(['accessToken', 'refreshToken', 'user']);

const storage = {
    async setItem(key: string, value: string) {
        if (isWeb || key === 'user') {
            await AsyncStorage.setItem(key, value);
            return;
        }

        try {
            await SecureStore.setItemAsync(key, value);
        } catch (error) {
            console.warn(`SecureStore failed for "${key}", falling back to AsyncStorage`, error);
            await AsyncStorage.setItem(key, value);
        }
    },

    async getItem(key: string): Promise<string | null> {
        try {
            if (isWeb || key === 'user') {
                return await AsyncStorage.getItem(key);
            }

            const secureValue = await SecureStore.getItemAsync(key);
            if (secureValue) return secureValue;

            return await AsyncStorage.getItem(key);
        } catch (error) {
            console.error('Storage getItem error:', error);
            if (isWeb || key === 'user') return null;
            try {
                return await AsyncStorage.getItem(key);
            } catch {
                return null;
            }
        }
    },

    async deleteItem(key: string) {
        try {
            if (isWeb || key === 'user') {
                await AsyncStorage.removeItem(key);
            } else {
                await SecureStore.deleteItemAsync(key);
                await AsyncStorage.removeItem(key);
            }
        } catch (error) {
            console.error('Storage deleteItem error:', error);
        }
    },

    async clearAuth() {
        await Promise.all(
            Array.from(AUTH_KEYS).map((key) => this.deleteItem(key))
        );
    },
};

export default storage;
