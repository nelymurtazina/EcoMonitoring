import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { citiesService, CityHistoryPoint } from '../../services/cities.service';
import styles from './CityCharts.module.css';

interface CityChartsProps {
  cityId: number;
}

const CityCharts: React.FC<CityChartsProps> = ({ cityId }) => {
  const [pm25History, setPm25History] = useState<CityHistoryPoint[]>([]);
  const [temperatureHistory, setTemperatureHistory] = useState<CityHistoryPoint[]>([]);
  const [o3History, setO3History] = useState<CityHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChartsData();
  }, [cityId]);

  const loadChartsData = async () => {
    try {
      setLoading(true);
      console.log(`Загрузка графиков для города ${cityId}...`);
      
      const [pm25, temp, o3] = await Promise.all([
        citiesService.getCityHistory(cityId, 'pm25'),
        citiesService.getCityHistory(cityId, 'temperature'),
        citiesService.getCityHistory(cityId, 'o3')
      ]);

      console.log('Полученные данные:', { pm25: pm25.length, temp: temp.length, o3: o3.length });

      setPm25History(pm25);
      setTemperatureHistory(temp);
      setO3History(o3);
    } catch (error) {
      console.error('Ошибка загрузки графиков:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatChartData = (history: CityHistoryPoint[]) => {
    return history.map(point => ({
      time: new Date(point.timestamp).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      value: point.value
    }));
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка графиков...</div>;
  }

  return (
    <div className={styles.chartsGrid}>
      <div className={styles.chartContainer}>
        <h3>PM2.5</h3>
        {pm25History.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formatChartData(pm25History)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} name="PM2.5 (µg/m³)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={styles.empty}>Нет данных</div>
        )}
      </div>

      <div className={styles.chartContainer}>
        <h3>Температура</h3>
        {temperatureHistory.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formatChartData(temperatureHistory)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} name="Температура (°C)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={styles.empty}>Нет данных</div>
        )}
      </div>

      <div className={styles.chartContainer}>
        <h3>O₃ (Озон)</h3>
        {o3History.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formatChartData(o3History)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} name="O₃ (µg/m³)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={styles.empty}>Нет данных</div>
        )}
      </div>
    </div>
  );
};

export default CityCharts;

