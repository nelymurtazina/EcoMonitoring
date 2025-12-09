import React, { useState, useMemo } from 'react';
import { useAssets } from '../../contexts/AssetsContext';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { Asset } from '../../types/asset.types';
import Filters from '../Filters/Filters';
import styles from './AssetTable.module.css';

const AssetTable: React.FC = () => {
  const { assets } = useAssets();
  const { addToPortfolio } = usePortfolio();
  const [addingAsset, setAddingAsset] = useState<number | null>(null);
  const [quantity, setQuantity] = useState<{ [key: number]: string }>({});
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedParameter, setSelectedParameter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const handleAddToPortfolio = async (asset: Asset) => {
    const qty = parseFloat(quantity[asset.id] || '0');
    if (qty <= 0) {
      alert('Введите порог больше 0');
      return;
    }

    setAddingAsset(asset.id);
    try {
      await addToPortfolio(asset.id, qty);
      setQuantity({ ...quantity, [asset.id]: '' });
      alert('Порог добавлен в отслеживание');
    } catch (error) {
      console.error('Ошибка при добавлении в портфель:', error);
    } finally {
      setAddingAsset(null);
    }
  };

  const formatValue = (value: number, unit?: string) =>
    `${value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${unit || ''}`.trim();

  const formatCategory = (type: string) => {
    if (type === 'air') return 'Воздух';
    if (type === 'water') return 'Вода';
    if (type === 'radiation') return 'Радиация';
    if (type === 'weather') return 'Погода';
    return 'Показатель';
  };

  const cities = useMemo(() => {
    const uniqueCities = new Set(assets.map(a => a.city).filter((c): c is string => Boolean(c)));
    return Array.from(uniqueCities).sort();
  }, [assets]);

  const parameters = useMemo(() => {
    const uniqueParams = new Set(assets.map(a => a.symbol || a.code).filter((p): p is string => Boolean(p)));
    return Array.from(uniqueParams).sort();
  }, [assets]);

  const categories = useMemo(() => {
    const uniqueCats = new Set(assets.map(a => formatCategory(a.type)));
    return Array.from(uniqueCats).sort() as string[];
  }, [assets]);

  const filteredAssets = useMemo(() => {
    return assets.filter(asset => {
      if (selectedCity !== 'all' && asset.city !== selectedCity) return false;
      if (selectedParameter !== 'all' && (asset.symbol || asset.code) !== selectedParameter) return false;
      if (selectedCategory !== 'all' && formatCategory(asset.type) !== selectedCategory) return false;
      return true;
    });
  }, [assets, selectedCity, selectedParameter, selectedCategory]);

  const handleResetFilters = () => {
    setSelectedCity('all');
    setSelectedParameter('all');
    setSelectedCategory('all');
  };

  return (
    <div className={styles.tableContainer}>
      <Filters
        selectedCity={selectedCity}
        selectedParameter={selectedParameter}
        selectedCategory={selectedCategory}
        cities={cities}
        parameters={parameters}
        categories={categories}
        onCityChange={setSelectedCity}
        onParameterChange={setSelectedParameter}
        onCategoryChange={setSelectedCategory}
        onReset={handleResetFilters}
      />
      {filteredAssets.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Нет данных по выбранным фильтрам</p>
          <button onClick={handleResetFilters} className={styles.resetButton}>
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <table className={styles.table}>
        <thead>
          <tr>
            <th>Показатель</th>
            <th>Город</th>
            <th>Категория</th>
            <th>Текущее значение</th>
            <th>Изменение за 24ч</th>
            <th>Источник</th>
            <th>Тренд (превью)</th>
            <th>Отслеживание</th>
          </tr>
        </thead>
        <tbody>
          {filteredAssets.map((asset) => (
            <tr key={asset.id}>
              <td>
                <div className={styles.assetInfo}>
                  <span className={styles.symbol}>{asset.symbol || asset.code}</span>
                  <span className={styles.name}>{asset.name}</span>
                </div>
              </td>
              <td>{asset.city || '—'}</td>
              <td>{formatCategory(asset.type)}</td>
              <td className={styles.price}>{formatValue(Number(asset.currentPrice || 0), asset.unit)}</td>
              <td
                className={`${styles.change} ${
                  Number(asset.change24h || 0) >= 0 ? styles.positive : styles.negative
                }`}
              >
                {Number(asset.change24h || 0) >= 0 ? '+' : ''}
                {Number(asset.change24h || 0).toFixed(2)}%{' '}
                {Number(asset.change24h || 0) >= 0 ? '▲' : '▼'}
              </td>
              <td>{asset.source || 'open-meteo.com'}</td>
              <td>
                <div className={styles.chartPreview}>
                  <div className={styles.miniChart}>
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={styles.chartBar}
                        style={{
                          height: `${50 + Math.random() * 50}%`,
                          backgroundColor:
                            Number(asset.change24h || 0) >= 0 ? '#16a34a' : '#0ea5e9'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </td>
              <td>
                <div className={styles.actions}>
                  <input
                    type="number"
                    placeholder="Порог"
                    value={quantity[asset.id] || ''}
                    onChange={(e) =>
                      setQuantity({ ...quantity, [asset.id]: e.target.value })
                    }
                    className={styles.quantityInput}
                    min="0"
                    step="0.01"
                  />
                  <button
                    onClick={() => handleAddToPortfolio(asset)}
                    disabled={addingAsset === asset.id}
                    className={styles.addButton}
                  >
                    {addingAsset === asset.id ? '...' : 'Следить'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      )}
    </div>
  );
};

export default AssetTable;

