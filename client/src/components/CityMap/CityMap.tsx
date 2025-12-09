import React, { useEffect, useRef, useState } from 'react';
import styles from './CityMap.module.css';

interface City {
  id: number;
  name: string;
  lat: number;
  lon: number;
}

interface CityData {
  city: City;
  overallIndex: number;
}

interface CityMapProps {
  cities: CityData[];
  selectedCityId?: number;
  onCityClick?: (cityId: number) => void;
}

declare global {
  interface Window {
    ymaps: any;
  }
}

const CityMap: React.FC<CityMapProps> = ({ cities, selectedCityId, onCityClick }) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [ymapsReady, setYmapsReady] = useState(false);

  // Загрузка Яндекс.Карт API
  useEffect(() => {
    if (window.ymaps) {
      window.ymaps.ready(() => setYmapsReady(true));
      return;
    }

    const script = document.createElement('script');
    // Используем версию без API ключа для демо (с ограничениями)
    script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
    script.async = true;
    
    script.onload = () => {
      window.ymaps.ready(() => {
        setYmapsReady(true);
      });
    };

    script.onerror = () => {
      console.error('Ошибка загрузки Яндекс.Карт');
    };

    document.head.appendChild(script);

    return () => {
      // Очистка скрипта при размонтировании
      const existingScript = document.querySelector('script[src*="api-maps.yandex.ru"]');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  // Инициализация карты
  useEffect(() => {
    if (!ymapsReady || !mapContainerRef.current || mapRef.current) return;

    window.ymaps.ready(() => {
      try {
        mapRef.current = new window.ymaps.Map(mapContainerRef.current, {
          center: [55.75, 37.61],
          zoom: 5,
          controls: ['zoomControl', 'fullscreenControl', 'typeSelector']
        });

        updateMarkers();
      } catch (error) {
        console.error('Ошибка инициализации карты:', error);
      }
    });
  }, [ymapsReady]);

  const updateMarkers = () => {
    if (!mapRef.current || !window.ymaps || !cities.length) return;

    try {
      // Удаляем старые маркеры
      markersRef.current.forEach(marker => {
        mapRef.current.geoObjects.remove(marker);
      });
      markersRef.current = [];

      // Добавляем маркеры для каждого города
      cities.forEach(({ city, overallIndex }) => {
        const color = overallIndex >= 70 ? '#10b981' : overallIndex >= 50 ? '#f59e0b' : '#ef4444';
        
        const marker = new window.ymaps.Placemark(
          [city.lat, city.lon],
          {
            balloonContent: `<div style="padding: 10px;"><strong>${city.name}</strong><br/>Индекс качества: ${overallIndex}/100</div>`,
            hintContent: city.name
          },
          {
            preset: 'islands#circleIcon',
            iconColor: color,
            iconSize: [30, 30]
          }
        );

        marker.events.add('click', () => {
          if (onCityClick) {
            onCityClick(city.id);
          }
        });

        mapRef.current.geoObjects.add(marker);
        markersRef.current.push(marker);

        if (selectedCityId === city.id) {
          mapRef.current.setCenter([city.lat, city.lon], 8);
          marker.balloon.open();
        }
      });
    } catch (error) {
      console.error('Ошибка обновления маркеров:', error);
    }
  };

  // Обновление маркеров при изменении данных
  useEffect(() => {
    if (mapRef.current && ymapsReady) {
      updateMarkers();
    }
  }, [cities, selectedCityId, ymapsReady]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.destroy();
        } catch (error) {
          console.error('Ошибка при удалении карты:', error);
        }
        mapRef.current = null;
      }
    };
  }, []);

  if (!ymapsReady) {
    return (
      <div className={styles.map} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Загрузка карты...</div>
      </div>
    );
  }

  return <div ref={mapContainerRef} className={styles.map} />;
};

export default CityMap;
