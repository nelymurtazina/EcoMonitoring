import api from './api';
import { Portfolio, AddToPortfolioRequest } from '../types/portfolio.types';

export const portfolioService = {
  getPortfolio: async (): Promise<Portfolio> => {
    const response = await api.get<Portfolio>('/portfolio');
    return response.data;
  },

  addToPortfolio: async (data: AddToPortfolioRequest): Promise<void> => {
    await api.post('/portfolio', data);
  },

  removeFromPortfolio: async (id: number): Promise<void> => {
    await api.delete(`/portfolio/${id}`);
  }
};



