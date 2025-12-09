import { Asset } from './asset.types';

export interface PortfolioItem {
  id: number;
  userId: number;
  assetId: number;
  quantity: number;
  asset: Asset;
  createdAt?: string;
  updatedAt?: string;
}

export interface Portfolio {
  items: PortfolioItem[];
  totalValue: number;
  totalChange: number;
  totalChangePercent: number;
}

export interface AddToPortfolioRequest {
  assetId: number;
  quantity: number;
}



