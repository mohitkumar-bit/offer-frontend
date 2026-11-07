import api from './api';

export type ApiStateLocation = {
  _id: string;
  name: string;
  code: string;
  isActive: boolean;
};

export type ApiCityLocation = {
  _id: string;
  name: string;
  label: string;
  isActive: boolean;
  state: {
    _id: string;
    name: string;
    code: string;
    isActive: boolean;
  } | null;
};

const locationService = {
  async getStates(): Promise<ApiStateLocation[]> {
    const response = await api.get('/locations/states');
    return response.data;
  },

  async getCities(): Promise<ApiCityLocation[]> {
    const response = await api.get('/locations/cities');
    return response.data;
  },
};

export default locationService;
