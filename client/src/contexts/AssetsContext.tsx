import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Asset, PriceUpdate } from '../types/asset.types';
import { assetsService } from '../services/assets.service';

interface AssetsContextType {
  assets: Asset[];
  loading: boolean;
  error: string | null;
  refreshAssets: () => Promise<void>;
  wsConnected: boolean;
}

const AssetsContext = createContext<AssetsContextType | undefined>(undefined);

export const AssetsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wsConnected] = useState(false);

  const refreshAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assetsService.getAllAssets();
      setAssets(data);
    } catch (err) {
      setError('Ошибка при загрузке активов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAssets();
  }, []);

  return (
    <AssetsContext.Provider
      value={{
        assets,
        loading,
        error,
        refreshAssets,
        wsConnected
      }}
    >
      {children}
    </AssetsContext.Provider>
  );
};

export const useAssets = () => {
  const context = useContext(AssetsContext);
  if (context === undefined) {
    throw new Error('useAssets must be used within an AssetsProvider');
  }
  return context;
};



