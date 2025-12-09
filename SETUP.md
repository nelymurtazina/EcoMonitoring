# Инструкция по запуску EcoMonitor

## Требования
- Node.js 18+ 
- npm или yarn
- PostgreSQL (опционально, можно запустить без БД)

## Установка и запуск

### 1. Установка зависимостей сервера
```bash
cd server
npm install
```

### 2. Установка зависимостей клиента
```bash
cd client
npm install
```

### 3. Настройка переменных окружения (опционально)

Создайте файл `server/.env`:
```
PORT=5000
DB_NAME=ecomonitor
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DISABLE_DB=true  # Запуск без БД
```

### 4. Запуск сервера
```bash
cd server
npm run dev
```

Сервер запустится на `http://localhost:5000`

### 5. Запуск клиента
```bash
cd client
npm run dev
```

Клиент запустится на `http://localhost:5173` (или другом порту, указанном Vite)

## Использование

1. Откройте браузер и перейдите на адрес клиента
2. Зарегистрируйтесь или войдите в систему
3. Выберите город из списка
4. Просмотрите данные о погоде, качестве воздуха, индексы качества
5. Изучите интерактивную карту с маркерами городов
6. Просмотрите графики за 24 часа

## API Endpoints

- `GET /api/assets/cities` - получить данные всех городов
- `GET /api/assets/cities/:id` - получить данные конкретного города
- `GET /api/assets/cities/history?cityId=1&parameter=pm25` - получить историю параметра
- `GET /api/assets/cities/list` - получить список городов

## Источники данных

- **Погода**: Open-Meteo API (температура, влажность, давление)
- **Качество воздуха**: Open-Meteo Air Quality API (PM2.5, PM10, CO, O₃)
- **Радиация**: Заглушка (в будущем - Росгидромет)
- **Качество воды**: Заглушка (в будущем - реальный API)
- **Карты**: Яндекс.Карты API

## Настройка Яндекс.Карт (опционально)

Для использования без ограничений рекомендуется получить API ключ:

1. Зарегистрируйтесь на https://developer.tech.yandex.ru/
2. Создайте новый ключ для JavaScript API и HTTP Геокодер
3. В файле `client/src/components/CityMap/CityMap.tsx` замените строку:
   ```typescript
   script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
   ```
   на:
   ```typescript
   script.src = 'https://api-maps.yandex.ru/2.1/?apikey=ВАШ_API_КЛЮЧ&lang=ru_RU';
   ```

Без API ключа карта будет работать с ограничениями (ограниченное количество запросов).

