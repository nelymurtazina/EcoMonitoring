import axios from 'axios';
import Asset from '../models/Asset';
import AssetPrice from '../models/AssetPrice';

const CBR_API_URL = process.env.CBR_API_URL || 'https://www.cbr-xml-daily.ru';

const CURRENCIES = [
  { symbol: 'USD/RUB', name: 'Доллар США', code: 'USD' },
  { symbol: 'EUR/RUB', name: 'Евро', code: 'EUR' },
  { symbol: 'CNY/RUB', name: 'Юань', code: 'CNY' }
];

interface CbrResponse {
  Valute: {
    [key: string]: {
      Value: number;
      Previous: number;
    };
  };
}

export const fetchCbrData = async () => {
  try {
    const response = await axios.get<CbrResponse>(
      `${CBR_API_URL}/daily_json.js`
    );

    const results = [];

    for (const currency of CURRENCIES) {
      try {
        const data = response.data.Valute[currency.code];
        if (!data) {
          console.warn(`Нет данных для ${currency.symbol}`);
          continue;
        }

        const currentPrice = data.Value || 0;
        const previousPrice = data.Previous || currentPrice;
        const change24h = previousPrice > 0 
          ? ((currentPrice - previousPrice) / previousPrice) * 100 
          : 0;

        const [asset] = await Asset.findOrCreate({
          where: { symbol: currency.symbol },
          defaults: {
            symbol: currency.symbol,
            name: currency.name,
            type: 'currency',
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
          symbol: currency.symbol,
          price: currentPrice,
          change: change24h
        });
      } catch (error) {
        console.error(`Ошибка при обработке данных для ${currency.symbol}:`, error);
      }
    }

    return results;
  } catch (error) {
    console.error('Ошибка при получении данных ЦБ РФ:', error);
    throw error;
  }
};



