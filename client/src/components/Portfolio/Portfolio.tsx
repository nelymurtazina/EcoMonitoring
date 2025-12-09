import React, { useState } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { useNavigate } from 'react-router-dom';
import styles from './Portfolio.module.css';

const Portfolio: React.FC = () => {
  const { portfolio, loading, removeFromPortfolio } = usePortfolio();
  const navigate = useNavigate();
  const [removing, setRemoving] = useState<number | null>(null);

  const handleRemove = async (id: number) => {
    if (!confirm('Удалить показатель из списка?')) return;

    setRemoving(id);
    try {
      await removeFromPortfolio(id);
    } catch (error) {
      console.error('Ошибка при удалении:', error);
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка отслеживаемых показателей...</div>;
  }

  if (!portfolio || portfolio.items.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Список наблюдений пуст</h2>
        <p>Добавьте показатели для отслеживания на странице обзора</p>
        <button onClick={() => navigate('/dashboard')} className={styles.button}>
          Перейти к показателям
        </button>
      </div>
    );
  }

  const formatMetric = (value: number, fractionDigits = 2) =>
    `${value.toLocaleString('ru-RU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits
    })} ед.`;

  return (
    <div className={styles.portfolio}>
      <header className={styles.header}>
        <h1>Отслеживаемые показатели</h1>
        <div className={styles.summary}>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Средний индекс:</span>
            <span className={styles.value}>
              {formatMetric(portfolio.totalValue)}
            </span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Динамика 24ч:</span>
            <span
              className={`${styles.value} ${
                portfolio.totalChange >= 0 ? styles.positive : styles.negative
              }`}
            >
              {portfolio.totalChange >= 0 ? '+' : ''}
              {portfolio.totalChangePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </header>

      <div className={styles.items}>
        {portfolio.items.map((item) => {
          if (!item.asset) {
            return null; 
          }

          const quantity = parseFloat(item.quantity?.toString() || '0');
          const currentPrice = parseFloat(item.asset.currentPrice?.toString() || '0');
          const change24h = parseFloat(item.asset.change24h?.toString() || '0');

          const impactScore = quantity * currentPrice;
          const assetChange = impactScore * (change24h / 100);

          return (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <div className={styles.assetInfo}>
                  <span className={styles.symbol}>{item.asset.symbol || item.asset.code || 'N/A'}</span>
                  <span className={styles.name}>{item.asset.name || 'Неизвестный показатель'}</span>
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  disabled={removing === item.id}
                  className={styles.removeButton}
                >
                  {removing === item.id ? '...' : '✕'}
                </button>
              </div>
              <div className={styles.itemDetails}>
                <div className={styles.detail}>
                  <span>Порог:</span>
                  <span>{quantity.toLocaleString('ru-RU')}</span>
                </div>
                <div className={styles.detail}>
                  <span>Текущее значение:</span>
                  <span>{formatMetric(currentPrice, 3)}</span>
                </div>
                <div className={styles.detail}>
                  <span>Индекс влияния:</span>
                  <span>
                    {formatMetric(impactScore)}
                  </span>
                </div>
                <div className={styles.detail}>
                  <span>Изменение:</span>
                  <span
                    className={
                      assetChange >= 0 ? styles.positive : styles.negative
                    }
                  >
                    {assetChange >= 0 ? '+' : ''}
                    {formatMetric(assetChange)}{' '}
                    ({change24h >= 0 ? '+' : ''}
                    {change24h.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Portfolio;

