import React, { useState, useEffect } from 'react';
import { citiesService, CityEcoData } from '../../services/cities.service';
import CityMap from '../CityMap/CityMap';
import CityCharts from '../CityCharts/CityCharts';
import Notification from '../Notification/Notification';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const [cities, setCities] = useState<CityEcoData[]>([]);
  const [selectedCity, setSelectedCity] = useState<CityEcoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCitiesData();
    const interval = setInterval(loadCitiesData, 5 * 60 * 1000); // Обновление каждые 5 минут
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (cities.length > 0 && !selectedCity) {
      setSelectedCity(cities[0]);
    }
  }, [cities, selectedCity]);

  const loadCitiesData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await citiesService.getAllCities();
      setCities(data);
      
      if (selectedCity) {
        const updated = data.find(c => c.city.id === selectedCity.city.id);
        if (updated) setSelectedCity(updated);
      }
    } catch (err) {
      setError('Ошибка загрузки данных');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelect = (cityId: number) => {
    const city = cities.find(c => c.city.id === cityId);
    if (city) {
      setSelectedCity(city);
    }
  };

  const getQualityColor = (index: number) => {
    if (index >= 70) return '#10b981';
    if (index >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getQualityLabel = (index: number) => {
    if (index >= 70) return 'Хорошее';
    if (index >= 50) return 'Удовлетворительное';
    return 'Плохое';
  };

  if (loading && cities.length === 0) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.loading}>Загрузка данных...</div>
      </div>
    );
  }

  if (error && cities.length === 0) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1>EcoMonitor</h1>
        <p className={styles.subtitle}>Мониторинг экологической обстановки в городах России</p>
      </header>

      {/* Выбор города */}
      <section className={styles.citySelection}>
        <h2>Выбор города</h2>
        <div className={styles.citiesList}>
          {cities.map((city) => (
            <button
              key={city.city.id}
              className={`${styles.cityButton} ${
                selectedCity?.city.id === city.city.id ? styles.active : ''
              }`}
              onClick={() => handleCitySelect(city.city.id)}
            >
              {city.city.name}
              {selectedCity?.city.id === city.city.id && ' ✓'}
            </button>
          ))}
        </div>
      </section>

      {selectedCity && (
        <>
          {/* Сводка и индекс качества */}
          <div className={styles.summaryGrid}>
            <section className={styles.summary}>
              <h2>Сводка</h2>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Температура:</span>
                <span className={styles.value}>
                  {selectedCity.weather.temperature > 0 ? '+' : ''}
                  {selectedCity.weather.temperature}°C
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Влажность:</span>
                <span className={styles.value}>{selectedCity.weather.humidity}%</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Давление:</span>
                <span className={styles.value}>{selectedCity.weather.pressure} мм</span>
              </div>
              {selectedCity.radiation && (
                <div className={styles.summaryItem}>
                  <span className={styles.label}>Радиация:</span>
                  <span className={styles.value}>{selectedCity.radiation} мкЗв/ч</span>
                </div>
              )}
            </section>

            <section className={styles.qualityIndex}>
              <h2>Индекс качества</h2>
              <div className={styles.indexItem}>
                <span className={styles.label}>Воздух:</span>
                <span
                  className={styles.value}
                  style={{ color: getQualityColor(selectedCity.airQualityIndex) }}
                >
                  {selectedCity.airQualityIndex}/100
                </span>
                <span className={styles.qualityLabel}>
                  ({getQualityLabel(selectedCity.airQualityIndex)})
                </span>
              </div>
              <div className={styles.indexItem}>
                <span className={styles.label}>Вода:</span>
                <span
                  className={styles.value}
                  style={{ color: getQualityColor(selectedCity.waterQualityIndex) }}
                >
                  {selectedCity.waterQualityIndex}/100
                </span>
                <span className={styles.qualityLabel}>
                  ({getQualityLabel(selectedCity.waterQualityIndex)})
                </span>
              </div>
              <div className={styles.indexItem}>
                <span className={styles.label}>Общий:</span>
                <span
                  className={styles.value}
                  style={{ color: getQualityColor(selectedCity.overallIndex) }}
                >
                  {selectedCity.overallIndex}/100
                </span>
                <span className={styles.qualityLabel}>
                  ({getQualityLabel(selectedCity.overallIndex)})
                </span>
              </div>
            </section>
          </div>

          {/* Интерактивная карта */}
          <section className={styles.mapSection}>
            <h2>Интерактивная карта</h2>
            <p className={styles.mapHint}>
              Красный = плохое качество, Желтый = удовлетворительное, Зеленый = хорошее
            </p>
            <CityMap
              cities={cities.map(c => ({
                city: c.city,
                overallIndex: c.overallIndex
              }))}
              selectedCityId={selectedCity.city.id}
              onCityClick={handleCitySelect}
            />
          </section>

          {/* Графики за 24 часа */}
          <section className={styles.chartsSection}>
            <h2>Графики и показатели (24 часа)</h2>
            <CityCharts cityId={selectedCity.city.id} />
          </section>
        </>
      )}

      <Notification />
    </div>
  );
};

export default Dashboard;
