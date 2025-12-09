import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Portfolio } from '../types/portfolio.types';
import { portfolioService } from '../services/portfolio.service';
import { useAuth } from './AuthContext';

interface PortfolioContextType {
  portfolio: Portfolio | null;
  loading: boolean;
  error: string | null;
  refreshPortfolio: () => Promise<void>;
  addToPortfolio: (assetId: number, quantity: number) => Promise<void>;
  removeFromPortfolio: (id: number) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPortfolio = async () => {
    if (!isAuthenticated) {
      setPortfolio(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await portfolioService.getPortfolio();
      if (data && data.items) {
        const normalizedData: Portfolio = {
          items: data.items.filter(item => item && item.asset),
          totalValue: Number(data.totalValue || 0),
          totalChange: Number(data.totalChange || 0),
          totalChangePercent: Number(data.totalChangePercent || 0)
        };
        setPortfolio(normalizedData);
      } else {
        setPortfolio({ items: [], totalValue: 0, totalChange: 0, totalChangePercent: 0 });
      }
    } catch (err) {
      setError('Ошибка при загрузке портфеля');
      console.error('Ошибка загрузки портфеля:', err);
      setPortfolio({ items: [], totalValue: 0, totalChange: 0, totalChangePercent: 0 });
    } finally {
      setLoading(false);
    }
  };

  const addToPortfolio = async (assetId: number, quantity: number) => {
    try {
      setError(null);
      await portfolioService.addToPortfolio({ assetId, quantity });
      await refreshPortfolio();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка при добавлении в портфель');
      throw err;
    }
  };

  const removeFromPortfolio = async (id: number) => {
    try {
      setError(null);
      await portfolioService.removeFromPortfolio(id);
      await refreshPortfolio();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка при удалении из портфеля');
      throw err;
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshPortfolio();
    } else {
      setPortfolio(null);
    }
  }, [isAuthenticated]);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        loading,
        error,
        refreshPortfolio,
        addToPortfolio,
        removeFromPortfolio
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (context === undefined) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};

