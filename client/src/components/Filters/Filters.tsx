import React from 'react';
import styles from './Filters.module.css';

interface FiltersProps {
  selectedCity: string;
  selectedParameter: string;
  selectedCategory: string;
  cities: string[];
  parameters: string[];
  categories: string[];
  onCityChange: (city: string) => void;
  onParameterChange: (param: string) => void;
  onCategoryChange: (category: string) => void;
  onReset: () => void;
}

const Filters: React.FC<FiltersProps> = ({
  selectedCity,
  selectedParameter,
  selectedCategory,
  cities,
  parameters,
  categories,
  onCityChange,
  onParameterChange,
  onCategoryChange,
  onReset
}) => {
  const hasActiveFilters = selectedCity !== 'all' || selectedParameter !== 'all' || selectedCategory !== 'all';

  return (
    <div className={styles.filters}>
      <div className={styles.filtersHeader}>
        <h3>Фильтры</h3>
        {hasActiveFilters && (
          <button onClick={onReset} className={styles.resetButton}>
            Сбросить
          </button>
        )}
      </div>
      <div className={styles.filtersGrid}>
        <div className={styles.filterGroup}>
          <label htmlFor="city-filter">Город</label>
          <select
            id="city-filter"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            className={styles.select}
          >
            <option value="all">Все города</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="parameter-filter">Параметр</label>
          <select
            id="parameter-filter"
            value={selectedParameter}
            onChange={(e) => onParameterChange(e.target.value)}
            className={styles.select}
          >
            <option value="all">Все параметры</option>
            {parameters.map((param) => (
              <option key={param} value={param}>
                {param}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="category-filter">Категория</label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className={styles.select}
          >
            <option value="all">Все категории</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default Filters;

