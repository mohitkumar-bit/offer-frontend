import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

const storage = {
    async setItem(key: string, value: string) {
        try {
            if (isWeb) {
                await AsyncStorage.setItem(key, value);
            } else {
                await SecureStore.setItemAsync(key, value);
            }
        } catch (error) {
            console.error('Storage setItem error:', error);
        }
    },

    async getItem(key: string): Promise<string | null> {
        try {
            if (isWeb) {
                return await AsyncStorage.getItem(key);
            } else {
                return await SecureStore.getItemAsync(key);
            }
        } catch (error) {
            console.error('Storage getItem error:', error);
            return null;
        }
    },

    async deleteItem(key: string) {
        try {
            if (isWeb) {
                await AsyncStorage.removeItem(key);
            } else {
                await SecureStore.deleteItemAsync(key);
            }
        } catch (error) {
            console.error('Storage deleteItem error:', error);
        }
    },

    async clearAuth() {
        await this.deleteItem('accessToken');
        await this.deleteItem('refreshToken');
        await this.deleteItem('user');
    }
};

export default storage;