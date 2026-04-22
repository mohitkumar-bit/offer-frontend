import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DeviceEventEmitter } from 'react-native';

import authService, { User } from '../services/auth.service';
import businessService, { Business } from '../services/business.service';
import couponService, { Coupon } from '../services/coupon.service';
import savedOfferService from '../services/savedOffer.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import storage from '../utils/storage';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    savedOffers: Coupon[];
    businesses: Business[];
    allCoupons: Coupon[];
    allBusinesses: Business[];
    login: (email: string, password?: string) => Promise<void>;
    signUp: (name: string, email: string, phone: string, password?: string) => Promise<void>;
    logout: () => Promise<void>;
    toggleSaveOffer: (offer: Coupon) => Promise<void>;
    refreshBusinesses: () => Promise<void>;
    refreshAllData: () => Promise<void>;
    updateProfile: (updates: { name?: string; phone?: string; avatar?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [savedOffers, setSavedOffers] = useState<Coupon[]>([]);
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [allCoupons, setAllCoupons] = useState<Coupon[]>([]);
    const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);

    useEffect(() => {
        loadInitialData();

        const subscription = DeviceEventEmitter.addListener('unauthorized', () => {
            logout();
        });

        return () => {
            subscription.remove();
        };
    }, []);

    const loadInitialData = async () => {
        try {
            const [storedUser, coupons, allBizs] = await Promise.all([
                storage.getItem('user'),
                couponService.getAllCoupons(),
                businessService.getAllBusinesses()
            ]);

            setAllCoupons(coupons);
            setAllBusinesses(allBizs);

            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                await Promise.all([
                    fetchBusinessData(parsedUser),
                    fetchSavedOffers()
                ]);
            }
        } catch (error) {
            console.error('Error loading initial data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchBusinessData = async (currentUser: User) => {
        try {
            const bizs = await businessService.getMyBusinesses();
            setBusinesses(bizs);
        } catch (error) {
            console.error('Error fetching businesses:', error);
        }
    };

    const fetchSavedOffers = async () => {
        try {
            const saves = await savedOfferService.getMySavedOffers();
            setSavedOffers(saves);
        } catch (error) {
            console.error('Error fetching saved offers:', error);
        }
    };

    const login = async (email: string, password?: string) => {
        setIsLoading(true);
        try {
            const data = await authService.login(email, password);
            const loggedInUser: User = {
                _id: data._id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                role: data.role as any,
                avatar: data.avatar,
            };
            setUser(loggedInUser);
            await storage.setItem('user', JSON.stringify(loggedInUser));
            await Promise.all([
                fetchBusinessData(loggedInUser),
                fetchSavedOffers()
            ]);
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const signUp = async (name: string, email: string, phone: string, password?: string) => {
        setIsLoading(true);
        try {
            const data = await authService.register(name, email, phone, password);
            const loggedInUser: User = {
                _id: data._id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                role: data.role as any,
            };
            setUser(loggedInUser);
            await storage.setItem('user', JSON.stringify(loggedInUser));
        } catch (error) {
            console.error('Signup failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await authService.logout();
            setUser(null);
            setBusinesses([]);
            setSavedOffers([]);
            await storage.deleteItem('user');
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleSaveOffer = async (offer: Coupon) => {
        if (!user) {
            // Alternatively, redirect to login or show alert
            console.warn("User must be logged in to save offers");
            return;
        }

        // Optimistic update
        setSavedOffers((prev) => {
            const isSaved = prev.some((o) => o._id === offer._id);
            if (isSaved) {
                return prev.filter((o) => o._id !== offer._id);
            } else {
                return [...prev, offer];
            }
        });

        // Backend sync
        try {
            const result = await savedOfferService.toggleSave(offer._id);
            // Optional: You could ensure state matches backend (e.g., if it failed to save)
        } catch (error) {
            console.error('Failed to toggle save on backend:', error);
            // Revert optimistic update on error
            setSavedOffers((prev) => {
                const isCurrentlySaved = prev.some((o) => o._id === offer._id);
                if (isCurrentlySaved) {
                    return prev.filter((o) => o._id !== offer._id);
                } else {
                    return [...prev, offer];
                }
            });
        }
    };

    const refreshBusinesses = async () => {
        if (user) await fetchBusinessData(user);
    };

    const refreshAllData = async () => {
        setIsLoading(true);
        try {
            const [coupons, allBizs] = await Promise.all([
                couponService.getAllCoupons(),
                businessService.getAllBusinesses()
            ]);
            setAllCoupons(coupons);
            setAllBusinesses(allBizs);
            if (user) {
                await Promise.all([
                    fetchBusinessData(user),
                    fetchSavedOffers()
                ]);
            }
        } catch (error) {
            console.error('Error refreshing data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateProfile = async (updates: { name?: string; phone?: string; avatar?: string }) => {
        setIsLoading(true);
        try {
            const updatedUser = await authService.updateProfile(updates);
            setUser((prev) => prev ? { ...prev, ...updatedUser } : null);
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                savedOffers,
                businesses,
                allCoupons,
                allBusinesses,
                login,
                signUp,
                logout,
                toggleSaveOffer,
                refreshBusinesses,
                refreshAllData,
                updateProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
