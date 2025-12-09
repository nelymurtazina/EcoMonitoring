import api from './api';
import { Asset, AssetPrice } from '../types/asset.types';

export const assetsService = {
  getAllAssets: async (): Promise<Asset[]> => {
    const response = await api.get<Asset[]>('/assets');
    return response.data;
  },

  getAssetById: async (id: number): Promise<Asset> => {
    const response = await api.get<Asset>(`/assets/${id}`);
    return response.data;
  },

  getAssetHistory: async (assetId?: number, from?: string, to?: string): Promise<AssetPrice[]> => {
    const params: any = {};
    if (assetId) params.assetId = assetId;
    if (from) params.from = from;
    if (to) params.to = to;

    const response = await api.get<AssetPrice[]>('/assets/history', { params });
    return response.data;
  }
};



