import api from './api';

export interface HomeBanner {
    tag: string;
    title: string;
    subtitle: string;
    discount: string;
    discountLabel: string;
    linkCategory: string;
    activeImageUrl: string | null;
    activeImageUrls: string[];
    bannerEnabled: boolean;
    imageOnly: boolean;
}

const defaultBanner: HomeBanner = {
    tag: 'HOT DEALS',
    title: 'Mega Deals',
    subtitle: 'Up to 50% OFF this week',
    discount: '50',
    discountLabel: 'OFF',
    linkCategory: 'Fashion',
    activeImageUrl: null,
    activeImageUrls: [],
    bannerEnabled: true,
    imageOnly: false,
};

const getHomeBanner = async (): Promise<HomeBanner> => {
    try {
        const response = await api.get('/banner');
        return {
            ...defaultBanner,
            ...response.data,
            activeImageUrls:
                response.data.activeImageUrls?.length > 0
                    ? response.data.activeImageUrls
                    : response.data.activeImageUrl
                      ? [response.data.activeImageUrl]
                      : [],
        };
    } catch {
        return defaultBanner;
    }
};

export default {
    getHomeBanner,
    defaultBanner,
};
