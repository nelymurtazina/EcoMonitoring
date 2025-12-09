import axios from 'axios';
import Asset from '../models/Asset';
import AssetPrice from '../models/AssetPrice';

const COINGECKO_API_URL = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';

const CRYPTOS = [
  { symbol: 'BTC', name: 'Bitcoin', coingeckoId: 'bitcoin' },
  { symbol: 'ETH', name: 'Ethereum', coingeckoId: 'ethereum' },
  { symbol: 'USDT', name: 'Tether', coingeckoId: 'tether' }
];

interface CoinGeckoResponse {
  [key: string]: {
    usd: number;
    usd_24h_change: number;
  };
}

export const fetchCoinGeckoData = async () => {
  try {
    const coinIds = CRYPTOS.map(c => c.coingeckoId).join(',');

    const response = await axios.get<CoinGeckoResponse>(
      `${COINGECKO_API_URL}/simple/price`,
      {
        params: {
          ids: coinIds,
          vs_currencies: 'usd',
          include_24hr_change: 'true'
        }
      }
    );

    const results = [];

    for (const crypto of CRYPTOS) {
      try {
        const data = response.data[crypto.coingeckoId];
        if (!data) {
          console.warn(`Нет данных для ${crypto.symbol}`);
          continue;
        }

        const currentPrice = data.usd || 0;
        const change24h = data.usd_24h_change || 0;

        const [asset] = await Asset.findOrCreate({
          where: { symbol: crypto.symbol },
          defaults: {
            symbol: crypto.symbol,
            name: crypto.name,
            type: 'crypto',
            currentPrice: currentPrice,
            change24h: change24h
          }
        });

        await asset.update({
          currentPrice: currentPrice,
          change24h: change24h
        });

        await AssetPrice.create({
          assetId: asset.id,
          price: currentPrice,
          timestamp: new Date()
        });

        results.push({
          symbol: crypto.symbol,
          price: currentPrice,
          change: change24h
        });
      } catch (error) {
        console.error(`Ошибка при обработке данных для ${crypto.symbol}:`, error);
      }
    }

    return results;
  } catch (error) {
    console.error('Ошибка при получении данных CoinGecko:', error);
    throw error;
  }
};



