import api from './api';

export interface ShopCategory {
    _id: string;
    name: string;
    icon?: string;
}

const categoryService = {
    async getCategories(): Promise<ShopCategory[]> {
        const response = await api.get('/categories');
        return response.data;
    },
};

export default categoryService;
