import { Request, Response } from 'express';
import { fetchAllCitiesData, fetchCityHistory, cities } from '../services/eco-aggregator.service';

// Получение данных для всех городов
export const getAllCities = async (_req: Request, res: Response): Promise<void> => {
  try {
    const citiesData = await fetchAllCitiesData();
    res.json(citiesData);
    return;
  } catch (error) {
    console.error('Ошибка при получении данных городов:', error);
    res.status(500).json({ error: 'Ошибка при получении данных городов' });
    return;
  }
};

// Получение данных для конкретного города
export const getCityById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const city = cities.find(c => c.id === Number(id));
    
    if (!city) {
      res.status(404).json({ error: 'Город не найден' });
      return;
    }

    const { fetchCityEcoData } = await import('../services/eco-aggregator.service');
    const cityData = await fetchCityEcoData(city);
    res.json(cityData);
    return;
  } catch (error) {
    console.error('Ошибка при получении данных города:', error);
    res.status(500).json({ error: 'Ошибка при получении данных города' });
    return;
  }
};

// Получение истории данных для города и параметра
export const getCityHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cityId, parameter } = req.query;
    
    if (!cityId || !parameter) {
      res.status(400).json({ error: 'Необходимо указать cityId и parameter' });
      return;
    }

    const validParameters = ['pm25', 'pm10', 'co', 'o3', 'temperature', 'humidity', 'pressure'];
    if (!validParameters.includes(parameter as string)) {
      res.status(400).json({ error: `Неверный параметр. Допустимые: ${validParameters.join(', ')}` });
      return;
    }

    const history = await fetchCityHistory(
      Number(cityId),
      parameter as any,
      24
    );

    console.log(`История для города ${cityId}, параметр ${parameter}: получено ${history.length} точек`);
    res.json(history);
    return;
  } catch (error) {
    console.error('Ошибка при получении истории:', error);
    res.status(500).json({ error: 'Ошибка при получении истории' });
    return;
  }
};

// Получение списка всех доступных городов
export const getCitiesList = async (_req: Request, res: Response): Promise<void> => {
  try {
    res.json(cities);
    return;
  } catch (error) {
    console.error('Ошибка при получении списка городов:', error);
    res.status(500).json({ error: 'Ошибка при получении списка городов' });
    return;
  }
};

// Старые методы для обратной совместимости
export const getAllAssets = async (_req: Request, res: Response): Promise<void> => {
  try {
    const citiesData = await fetchAllCitiesData();
    // Преобразуем в старый формат для совместимости
    const assets = citiesData.flatMap(cityData => [
      {
        id: cityData.city.id * 10 + 1,
        symbol: 'PM2.5',
        code: 'PM2.5',
        name: `PM2.5 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.pm25,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 2,
        symbol: 'PM10',
        code: 'PM10',
        name: `PM10 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.pm10,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 3,
        symbol: 'CO',
        code: 'CO',
        name: `CO (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.co,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 4,
        symbol: 'O3',
        code: 'O3',
        name: `O3 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.o3,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      }
    ]);
    
    res.json(assets);
    return;
  } catch (error) {
    console.error('Ошибка при получении активов:', error);
    res.status(500).json({ error: 'Ошибка при получении активов' });
    return;
  }
};

export const getAssetById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const citiesData = await fetchAllCitiesData();
    
    // Преобразуем в старый формат
    const assets = citiesData.flatMap(cityData => [
      {
        id: cityData.city.id * 10 + 1,
        symbol: 'PM2.5',
        code: 'PM2.5',
        name: `PM2.5 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.pm25,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 2,
        symbol: 'PM10',
        code: 'PM10',
        name: `PM10 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.pm10,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 3,
        symbol: 'CO',
        code: 'CO',
        name: `CO (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.co,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      },
      {
        id: cityData.city.id * 10 + 4,
        symbol: 'O3',
        code: 'O3',
        name: `O3 (${cityData.city.name})`,
        city: cityData.city.name,
        type: 'air',
        unit: 'µg/m³',
        currentPrice: cityData.airQuality.o3,
        change24h: 0,
        source: 'open-meteo.com',
        updatedAt: cityData.updatedAt
      }
    ]);
    
    const asset = assets.find((a) => a.id === Number(id));
    if (!asset) {
      res.status(404).json({ error: 'Показатель не найден' });
      return;
    }

    res.json(asset);
    return;
  } catch (error) {
    console.error('Ошибка при получении актива:', error);
    res.status(500).json({ error: 'Ошибка при получении актива' });
    return;
  }
};

export const getAssetHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { assetId } = req.query;
    if (!assetId) {
      res.status(400).json({ error: 'Необходимо указать assetId' });
      return;
    }

    // Преобразуем assetId в cityId и parameter
    const cityId = Math.floor(Number(assetId) / 10);
    const paramIndex = Number(assetId) % 10;
    const parameters = ['pm25', 'pm10', 'co', 'o3'];
    const parameter = parameters[paramIndex - 1];

    if (!parameter) {
      res.status(404).json({ error: 'Параметр не найден' });
      return;
    }

    const history = await fetchCityHistory(cityId, parameter as any, 24);
    res.json(history.map((h, idx) => ({
      id: idx,
      assetId: Number(assetId),
      price: h.value,
      timestamp: h.timestamp
    })));
    return;
  } catch (error) {
    console.error('Ошибка при получении истории:', error);
    res.status(500).json({ error: 'Ошибка при получении истории' });
    return;
  }
};
