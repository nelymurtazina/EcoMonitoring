import api from './api';

export interface CityEcoData {
  city: {
    id: number;
    name: string;
    code: string;
    lat: number;
    lon: number;
  };
  weather: {
    temperature: number;
    humidity: number;
    pressure: number;
  };
  airQuality: {
    pm25: number;
    pm10: number;
    co: number;
    o3: number;
  };
  radiation?: number;
  waterQuality?: number;
  airQualityIndex: number;
  waterQualityIndex: number;
  overallIndex: number;
  updatedAt: string;
}

export interface CityHistoryPoint {
  id: number;
  cityId: number;
  parameter: string;
  value: number;
  timestamp: string;
}

export const citiesService = {
  getAllCities: async (): Promise<CityEcoData[]> => {
    const response = await api.get<CityEcoData[]>('/assets/cities');
    return response.data;
  },

  getCityById: async (id: number): Promise<CityEcoData> => {
    const response = await api.get<CityEcoData>(`/assets/cities/${id}`);
    return response.data;
  },

  getCityHistory: async (cityId: number, parameter: string): Promise<CityHistoryPoint[]> => {
    const response = await api.get<CityHistoryPoint[]>('/assets/cities/history', {
      params: { cityId, parameter }
    });
    return response.data;
  },

  getCitiesList: async () => {
    const response = await api.get('/assets/cities/list');
    return response.data;
  }
};

