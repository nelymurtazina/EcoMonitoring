import React, { useEffect, useState } from 'react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { assetsService } from '../../services/assets.service';
import { AssetPrice } from '../../types/asset.types';
import styles from './PriceChart.module.css';

interface PriceChartProps {
  title: string;
  type?: 'line' | 'pie';
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const PriceChart: React.FC<PriceChartProps> = ({ title, type = 'line' }) => {
  const { portfolio } = usePortfolio();
  const [history, setHistory] = useState<AssetPrice[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const data = await assetsService.getAssetHistory();
        setHistory(data.slice(-100));
      } catch (error) {
        console.error('Ошибка при загрузке истории:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className={styles.chartContainer}>
        <h3>{title}</h3>
        <div className={styles.loading}>Загрузка графика...</div>
      </div>
    );
  }

  if (type === 'pie') {
    const pieData = portfolio?.items.map((item) => {
      const value =
        parseFloat(item.quantity.toString()) *
        parseFloat(item.asset.currentPrice.toString());
      return {
        name: item.asset.symbol,
        value: value
      };
    }) || [];

    return (
      <div className={styles.chartContainer}>
        <h3>{title}</h3>
        {pieData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className={styles.empty}>Нет данных для отображения</div>
        )}
      </div>
    );
  }

  const chartData = history
    .filter((item) => item.asset)
    .reduce((acc: any[], item) => {
      const symbol = item.asset?.symbol || item.asset?.code || '';
      const date = new Date(item.timestamp).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const existing = acc.find((d) => d.time === date);
      if (existing) {
        existing[symbol] = parseFloat(item.price.toString());
      } else {
        acc.push({
          time: date,
          [symbol]: parseFloat(item.price.toString())
        });
      }

      return acc;
    }, [])
    .slice(-50);

  const symbols = [...new Set(history.map((item) => item.asset?.symbol || item.asset?.code).filter(Boolean))];

  return (
    <div className={styles.chartContainer}>
      <h3>{title}</h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            {symbols.slice(0, 5).map((symbol, index) => (
              <Line
                key={symbol}
                type="monotone"
                dataKey={symbol}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className={styles.empty}>Нет данных для отображения</div>
      )}
    </div>
  );
};

export default PriceChart;

