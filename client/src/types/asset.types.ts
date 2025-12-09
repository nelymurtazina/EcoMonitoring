export type AssetType = 'air' | 'water' | 'radiation' | 'weather';

export interface Asset {
  id: number;
  symbol?: string;
  code: string;
  name: string;
  type: AssetType;
  city?: string;
  unit?: string;
  source?: string;
  currentPrice: number;
  change24h: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetPrice {
  id: number;
  assetId: number;
  price: number;
  timestamp: string;
  asset?: Asset;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
}

export interface WebSocketMessage {
  type: 'connected' | 'price_update' | 'subscribed';
  data?: PriceUpdate[];
  message?: string;
  timestamp?: string;
}



