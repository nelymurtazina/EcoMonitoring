import axios from 'axios';
import Asset from '../models/Asset';
import AssetPrice from '../models/AssetPrice';

const MOEX_API_URL = process.env.MOEX_API_URL || 'https://iss.moex.com/iss';

const STOCKS = [
  { symbol: 'SBER', name: 'Сбербанк' },
  { symbol: 'GAZP', name: 'Газпром' },
  { symbol: 'YNDX', name: 'Яндекс' }
];

interface MoexResponse {
  marketdata: {
    data: Array<Array<any>>;
  };
}

export const fetchMoexData = async () => {
  try {
    const results = [];

    for (const stock of STOCKS) {
      try {
        const response = await axios.get<MoexResponse>(
          `${MOEX_API_URL}/engines/stock/markets/shares/securities/${stock.symbol}.json`,
          {
            params: {
              'iss.only': 'marketdata',
              'iss.meta': 'off',
              'securities': 'columns,data',
              'marketdata': 'columns,data'
            }
          }
        );

        const marketData = response.data.marketdata?.data?.[0];
        if (!marketData) {
          console.warn(`Нет данных для ${stock.symbol}`);
          continue;
        }

        const LAST_PRICE_INDEX = 12; 
        const CHANGE_INDEX = 9;
        
        const currentPrice = marketData[LAST_PRICE_INDEX] || 0;
        const change = marketData[CHANGE_INDEX] || 0;
        const changePercent = currentPrice > 0 && change !== 0 
          ? (change / (currentPrice - change)) * 100 
          : 0;

        const [asset] = await Asset.findOrCreate({
          where: { symbol: stock.symbol },
          defaults: {
            symbol: stock.symbol,
            name: stock.name,
            type: 'stock',
            currentPrice: currentPrice,
            change24h: changePercent
          }
        });

        await asset.update({
          currentPrice: currentPrice,
          change24h: changePercent
        });
        
        await AssetPrice.create({
          assetId: asset.id,
          price: currentPrice,
          timestamp: new Date()
        });

        results.push({
          symbol: stock.symbol,
          price: currentPrice,
          change: changePercent
        });
      } catch (error) {
        console.error(`Ошибка при получении данных для ${stock.symbol}:`, error);
      }
    }

    return results;
  } catch (error) {
    console.error('Ошибка при получении данных MOEX:', error);
    throw error;
  }
};

