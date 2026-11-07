import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DeviceEventEmitter } from 'react-native';

import authService, { User } from '../services/auth.service';
import businessService, { Business } from '../services/business.service';
import couponService, { Coupon } from '../services/coupon.service';
import bannerService, { HomeBanner } from '../services/banner.service';
import savedOfferService from '../services/savedOffer.service';
import categoryService, { ShopCategory } from '../services/category.service';
import storage from '../utils/storage';
import { getLocationFilterParams } from '../utils/locationFilter';
import { isOfferExpired } from '../utils/offerFilters';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    savedOffers: Coupon[];
    businesses: Business[];
    allCoupons: Coupon[];
    featuredCoupons: Coupon[];
    allBusinesses: Business[];
    shopCategories: ShopCategory[];
    homeBanner: HomeBanner;
    login: (email: string, password?: string) => Promise<void>;
    signUp: (name: string, email: string, phone: string, password?: string) => Promise<void>;
    logout: () => Promise<void>;
    toggleSaveOffer: (offer: Coupon) => Promise<void>;
    refreshBusinesses: () => Promise<void>;
    refreshAllData: () => Promise<void>;
    updateProfile: (updates: { name?: string; phone?: string; avatar?: string; city?: string; state?: string }) => Promise<User>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [savedOffers, setSavedOffers] = useState<Coupon[]>([]);
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [allCoupons, setAllCoupons] = useState<Coupon[]>([]);
    const [featuredCoupons, setFeaturedCoupons] = useState<Coupon[]>([]);
    const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
    const [shopCategories, setShopCategories] = useState<ShopCategory[]>([]);
    const [homeBanner, setHomeBanner] = useState<HomeBanner>(bannerService.defaultBanner);

    useEffect(() => {
        loadInitialData();

        const subscription = DeviceEventEmitter.addListener('unauthorized', () => {
            // Clear in-memory session immediately so RootLayout can redirect to login
            setUser(null);
            setBusinesses([]);
            setSavedOffers([]);
            setIsLoading(false);
            storage.clearAuth().catch(() => undefined);
        });

        return () => {
            subscription.remove();
        };
    }, []);

    const fetchPublicCatalogData = async (currentUser?: User | null) => {
        const locationParams = getLocationFilterParams(currentUser);

        const [coupons, featured, allBizs, banner, categories] = await Promise.all([
            couponService.getAllCoupons(locationParams),
            couponService.getFeaturedCoupons(locationParams),
            businessService.getAllBusinesses(locationParams),
            bannerService.getHomeBanner(),
            categoryService.getCategories(),
        ]);

        setAllCoupons((coupons || []).filter((c) => !isOfferExpired(c.expiryDate)));
        setFeaturedCoupons((featured || []).filter((c) => !isOfferExpired(c.expiryDate)));
        setAllBusinesses(allBizs);
        setHomeBanner(banner);
        setShopCategories(categories);
    };

    const loadInitialData = async () => {
        const restoredUser = await authService.restoreSession();
        const locationParams = getLocationFilterParams(restoredUser);

        const [couponsResult, featuredResult, businessesResult, bannerResult, categoriesResult] = await Promise.allSettled([
            couponService.getAllCoupons(locationParams),
            couponService.getFeaturedCoupons(locationParams),
            businessService.getAllBusinesses(locationParams),
            bannerService.getHomeBanner(),
            categoryService.getCategories(),
        ]);

        if (couponsResult.status === 'fulfilled') {
            setAllCoupons((couponsResult.value || []).filter((c) => !isOfferExpired(c.expiryDate)));
        } else {
            console.warn('Failed to load coupons:', couponsResult.reason);
        }

        if (featuredResult.status === 'fulfilled') {
            setFeaturedCoupons((featuredResult.value || []).filter((c) => !isOfferExpired(c.expiryDate)));
        } else {
            console.warn('Failed to load featured coupons:', featuredResult.reason);
        }

        if (businessesResult.status === 'fulfilled') {
            setAllBusinesses(businessesResult.value);
        } else {
            console.warn('Failed to load businesses:', businessesResult.reason);
        }

        if (bannerResult.status === 'fulfilled') {
            setHomeBanner(bannerResult.value);
        } else {
            console.warn('Failed to load home banner:', bannerResult.reason);
        }

        if (categoriesResult.status === 'fulfilled') {
            setShopCategories(categoriesResult.value);
        } else {
            console.warn('Failed to load categories:', categoriesResult.reason);
        }

        if (restoredUser) {
            setUser(restoredUser);
            await Promise.allSettled([
                fetchBusinessData(restoredUser),
                fetchSavedOffers(),
            ]);
        }

        setIsLoading(false);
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
                city: data.city,
                state: data.state,
            };
            setUser(loggedInUser);
            await storage.setItem('user', JSON.stringify(loggedInUser));
            await Promise.all([
                fetchPublicCatalogData(loggedInUser),
                fetchBusinessData(loggedInUser),
                fetchSavedOffers(),
            ]);
        } catch (error) {
            console.error('Login failed:', (error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? error);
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
                avatar: data.avatar,
                city: data.city,
                state: data.state,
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
            await fetchPublicCatalogData(user);
            if (user) {
                await Promise.all([
                    fetchBusinessData(user),
                    fetchSavedOffers(),
                ]);
            }
        } catch (error) {
            console.error('Error refreshing data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateProfile = async (updates: {
        name?: string;
        phone?: string;
        avatar?: string;
        city?: string;
        state?: string;
    }) => {
        setIsLoading(true);
        try {
            const updatedUser = await authService.updateProfile(updates);
            const locationChanged =
                updates.city !== undefined || updates.state !== undefined;

            setUser((prev) => {
                const nextUser = prev ? { ...prev, ...updatedUser } : null;
                if (nextUser) {
                    storage.setItem('user', JSON.stringify(nextUser));
                }
                return nextUser;
            });

            if (locationChanged) {
                const nextUser = user ? { ...user, ...updatedUser } : updatedUser;
                await fetchPublicCatalogData(nextUser);
            }

            return updatedUser;
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const changePassword = async (currentPassword: string, newPassword: string) => {
        try {
            await authService.changePassword(currentPassword, newPassword);
        } catch (error) {
            console.error('Error changing password:', error);
            throw error;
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
                featuredCoupons,
                allBusinesses,
                shopCategories,
                homeBanner,
                login,
                signUp,
                logout,
                toggleSaveOffer,
                refreshBusinesses,
                refreshAllData,
                updateProfile,
                changePassword,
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
