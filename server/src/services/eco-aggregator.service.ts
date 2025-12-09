import fetch from 'node-fetch';

export interface City {
  id: number;
  name: string;
  code: string;
  lat: number;
  lon: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
}

export interface AirQualityData {
  pm25: number;
  pm10: number;
  co: number;
  o3: number;
}

export interface CityEcoData {
  city: City;
  weather: WeatherData;
  airQuality: AirQualityData;
  radiation?: number;
  waterQuality?: number;
  airQualityIndex: number;
  waterQualityIndex: number;
  overallIndex: number;
  updatedAt: string;
}

export interface EcoHistoryPoint {
  id: number;
  cityId: number;
  parameter: string;
  value: number;
  timestamp: string;
}

export const cities: City[] = [
  { id: 1, name: 'Москва', code: 'moscow', lat: 55.751244, lon: 37.618423 },
  { id: 2, name: 'Санкт-Петербург', code: 'spb', lat: 59.9375, lon: 30.3086 },
  { id: 3, name: 'Екатеринбург', code: 'ekb', lat: 56.8389, lon: 60.6057 },
  { id: 4, name: 'Новосибирск', code: 'novosibirsk', lat: 55.0415, lon: 82.9346 },
  { id: 5, name: 'Краснодар', code: 'krasnodar', lat: 45.0355, lon: 38.9753 }
];

// Получение данных о погоде через OpenWeatherMap API (используем open-meteo как альтернативу)
const fetchWeatherData = async (city: City): Promise<WeatherData> => {
  try {
    const params = new URLSearchParams({
      latitude: city.lat.toString(),
      longitude: city.lon.toString(),
      hourly: 'temperature_2m,relative_humidity_2m,surface_pressure',
      timezone: 'Europe/Moscow',
      forecast_days: '1'
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Weather fetch failed: ${response.status}`);
    }

    const data = await response.json();
    const hourly = data.hourly;
    
    if (!hourly || !hourly.time || hourly.time.length === 0) {
      throw new Error('No weather data available');
    }

    const lastIndex = hourly.time.length - 1;
    return {
      temperature: Math.round(hourly.temperature_2m[lastIndex]),
      humidity: Math.round(hourly.relative_humidity_2m[lastIndex]),
      pressure: Math.round(hourly.surface_pressure[lastIndex])
    };
  } catch (error) {
    console.error(`Ошибка получения погоды для ${city.name}:`, error);
    // Возвращаем значения по умолчанию
    return { temperature: 0, humidity: 0, pressure: 0 };
  }
};

// Получение данных о качестве воздуха
const fetchAirQualityData = async (city: City): Promise<AirQualityData> => {
  try {
    const params = new URLSearchParams({
      latitude: city.lat.toString(),
      longitude: city.lon.toString(),
      hourly: 'pm10,pm2_5,carbon_monoxide,ozone',
      past_days: '1',
      forecast_days: '0',
      timezone: 'Europe/Moscow'
    });

    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Air quality fetch failed: ${response.status}`);
    }

    const data = await response.json();
    const hourly = data.hourly;
    
    if (!hourly || !hourly.time || hourly.time.length === 0) {
      throw new Error('No air quality data available');
    }

    const lastIndex = hourly.time.length - 1;
    return {
      pm25: Number((hourly.pm2_5[lastIndex] || 0).toFixed(2)),
      pm10: Number((hourly.pm10[lastIndex] || 0).toFixed(2)),
      co: Number((hourly.carbon_monoxide[lastIndex] || 0).toFixed(2)),
      o3: Number((hourly.ozone[lastIndex] || 0).toFixed(2))
    };
  } catch (error) {
    console.error(`Ошибка получения качества воздуха для ${city.name}:`, error);
    return { pm25: 0, pm10: 0, co: 0, o3: 0 };
  }
};

// Расчет индекса качества воздуха (AQI) на основе PM2.5
const calculateAirQualityIndex = (pm25: number): number => {
  // Упрощенный расчет AQI на основе PM2.5
  // 0-50: хорошее (0-100 баллов)
  // 51-100: удовлетворительное (50-75 баллов)
  // 101-150: умеренное (25-50 баллов)
  // 151+: плохое (0-25 баллов)
  if (pm25 <= 12) return Math.max(90, 100 - (pm25 / 12) * 10);
  if (pm25 <= 35) return Math.max(70, 90 - ((pm25 - 12) / 23) * 20);
  if (pm25 <= 55) return Math.max(50, 70 - ((pm25 - 35) / 20) * 20);
  if (pm25 <= 150) return Math.max(25, 50 - ((pm25 - 55) / 95) * 25);
  return Math.max(0, 25 - ((pm25 - 150) / 100) * 25);
};

// Расчет индекса качества воды (упрощенный, на основе доступных данных)
const calculateWaterQualityIndex = (_city: City): number => {
  // В реальности здесь должен быть запрос к API качества воды
  // Пока используем случайное значение в диапазоне 60-90 для демонстрации
  return Math.floor(Math.random() * 30) + 60;
};

// Получение данных о радиации (упрощенная версия)
const fetchRadiationData = async (city: City): Promise<number> => {
  try {
    // В реальности здесь должен быть запрос к API Росгидромета
    // Пока возвращаем нормальное значение (0.10-0.20 мкЗв/ч)
    return Number((0.10 + Math.random() * 0.10).toFixed(2));
  } catch (error) {
    console.error(`Ошибка получения радиации для ${city.name}:`, error);
    return 0.15;
  }
};

// Получение всех экологических данных для города
export const fetchCityEcoData = async (city: City): Promise<CityEcoData> => {
  try {
    const [weather, airQuality, radiation] = await Promise.all([
      fetchWeatherData(city),
      fetchAirQualityData(city),
      fetchRadiationData(city)
    ]);

    const airQualityIndex = calculateAirQualityIndex(airQuality.pm25);
    const waterQualityIndex = calculateWaterQualityIndex(city);
    const overallIndex = Math.round((airQualityIndex + waterQualityIndex) / 2);

    return {
      city,
      weather,
      airQuality,
      radiation,
      waterQuality: waterQualityIndex,
      airQualityIndex,
      waterQualityIndex,
      overallIndex,
      updatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error(`Ошибка получения данных для ${city.name}:`, error);
    throw error;
  }
};

// Получение данных для всех городов
export const fetchAllCitiesData = async (): Promise<CityEcoData[]> => {
  const results = await Promise.allSettled(
    cities.map(city => fetchCityEcoData(city))
  );

  return results
    .filter((result): result is PromiseFulfilledResult<CityEcoData> => result.status === 'fulfilled')
    .map(result => result.value);
};

// Получение истории данных для города и параметра
export const fetchCityHistory = async (
  cityId: number,
  parameter: 'pm25' | 'pm10' | 'co' | 'o3' | 'temperature' | 'humidity' | 'pressure',
  hours: number = 24
): Promise<EcoHistoryPoint[]> => {
  const city = cities.find(c => c.id === cityId);
  if (!city) return [];

  try {
    const isWeather = ['temperature', 'humidity', 'pressure'].includes(parameter);
    
    if (isWeather) {
      const params = new URLSearchParams({
        latitude: city.lat.toString(),
        longitude: city.lon.toString(),
        hourly: parameter === 'temperature' ? 'temperature_2m' : 
                parameter === 'humidity' ? 'relative_humidity_2m' : 'surface_pressure',
        past_days: '1',
        timezone: 'Europe/Moscow'
      });

      const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API failed: ${response.status}`);
      }
      
      const data = await response.json();
      const hourly = data.hourly;
      
      if (!hourly || !hourly.time) {
        console.warn(`Нет hourly данных для ${parameter} в ${city.name}`);
        return [];
      }

      const key = parameter === 'temperature' ? 'temperature_2m' : 
                  parameter === 'humidity' ? 'relative_humidity_2m' : 'surface_pressure';
      const values = hourly[key] || [];
      const times = hourly.time || [];

      if (!values.length || !times.length) {
        console.warn(`Нет данных для ${parameter} в ${city.name}`);
        return [];
      }

      const startIndex = Math.max(0, values.length - hours);
      const slicedValues = values.slice(startIndex);
      const slicedTimes = times.slice(startIndex);

      return slicedValues.map((value: number, index: number) => ({
        id: cityId * 10000 + index,
        cityId,
        parameter,
        value: Number(value.toFixed(2)),
        timestamp: slicedTimes[index] || new Date().toISOString()
      }));
    } else {
      const apiKeyMap: Record<string, string> = {
        pm25: 'pm2_5',
        pm10: 'pm10',
        co: 'carbon_monoxide',
        o3: 'ozone'
      };

      const params = new URLSearchParams({
        latitude: city.lat.toString(),
        longitude: city.lon.toString(),
        hourly: apiKeyMap[parameter],
        past_days: '1',
        timezone: 'Europe/Moscow'
      });

      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Air Quality API failed: ${response.status}`);
      }
      
      const data = await response.json();
      const hourly = data.hourly;
      
      if (!hourly || !hourly.time) {
        console.warn(`Нет hourly данных для ${parameter} в ${city.name}`);
        return [];
      }

      const values = hourly[apiKeyMap[parameter]] || [];
      const times = hourly.time || [];

      if (!values.length || !times.length) {
        console.warn(`Нет данных для ${parameter} в ${city.name}`);
        return [];
      }

      const startIndex = Math.max(0, values.length - hours);
      const slicedValues = values.slice(startIndex);
      const slicedTimes = times.slice(startIndex);

      return slicedValues.map((value: number, index: number) => ({
        id: cityId * 10000 + index,
        cityId,
        parameter,
        value: Number(value.toFixed(2)),
        timestamp: slicedTimes[index] || new Date().toISOString()
      }));
    }
  } catch (error) {
    console.error(`Ошибка получения истории для ${city.name}, параметр ${parameter}:`, error);
    return [];
  }
};
