/**
 * Route path constants for type-safe navigation
 */

export const ROUTES = {
    ROOT: '/',
    SPLASH: '/splash',
    AUTH: {
        LOGIN: '/auth/login',
        SIGNUP: '/auth/signup',
        SETUP_LOCATION: '/auth/setup-location',
    },
    TABS: {
        ROOT: '/(tabs)',
        HOME: '/',
        CATEGORIES: '/categories',
        OFFERS: '/offers',
        SAVED: '/saved',
        PROFILE: '/profile',
        EXPLORE: '/explore',
        NOTIFICATIONS: '/notifications',
    },
    BUSINESS: {
        DASHBOARD: '/business/dashboard',
        EDIT: '/business/edit',
        OFFERS: '/business/offers',
        ADD_OFFER: '/business/add-offer',
        EMPLOYEES: '/business/employees',
        REGISTRATION_REQUESTS: '/business/registration-requests',
    },
    PROFILE: {
        ACCOUNT: '/profile/account',
        BUSINESS_OWNER: '/profile/business-owner',
        RECENTLY_VIEWED: '/profile/recently-viewed',
        REVIEWS: '/profile/reviews',
    },
    ONBOARDING: {
        INDEX: '/onboarding/index',
        STEP2: '/onboarding/step2',
        STEP3: '/onboarding/step3',
    },
    SELECT_LOCATION: '/select-location',
    DYNAMIC: {
        CATEGORY: '/category/[category]',
        OFFER: '/offer/[id]',
        SHOP: '/shop/[id]',
    }
} as const;

export type AuthRoute = (typeof ROUTES.AUTH)[keyof typeof ROUTES.AUTH];
export type TabRoute = (typeof ROUTES.TABS)[keyof typeof ROUTES.TABS];
export type BusinessRoute = (typeof ROUTES.BUSINESS)[keyof typeof ROUTES.BUSINESS];
export type ProfileRoute = (typeof ROUTES.PROFILE)[keyof typeof ROUTES.PROFILE];
export type OnboardingRoute = (typeof ROUTES.ONBOARDING)[keyof typeof ROUTES.ONBOARDING];
export type DynamicRoute = (typeof ROUTES.DYNAMIC)[keyof typeof ROUTES.DYNAMIC];
