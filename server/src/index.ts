import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { sequelize } from './config/database';
import './models';
import { initializeWebSocket } from './services/websocket.service';
import { startDataUpdater } from './services/data-updater.service';

dotenv.config();

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRoutes from './routes/auth.routes';
import assetsRoutes from './routes/assets.routes';
import portfolioRoutes from './routes/portfolio.routes';

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/assets', assetsRoutes);
app.use('/api/portfolio', portfolioRoutes);

const startServer = async () => {
  try {
    if (process.env.DISABLE_DB !== 'true') {
      await sequelize.authenticate();
      console.log('Подключение к базе данных установлено.');

      if (process.env.NODE_ENV !== 'production') {
        await sequelize.sync({ alter: true });
        console.log('Модели синхронизированы с базой данных.');
      }
    } else {
      console.log('Запуск без БД (DISABLE_DB=true)');
    }

    initializeWebSocket(server);
    startDataUpdater();

    server.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`http://localhost:${PORT}`);
      console.log(`WebSocket: ws://localhost:${PORT}/ws/prices`);
    });
  } catch (error) {
    console.error('Ошибка при запуске сервера:', error);
    process.exit(1);
  }
};

startServer();

export default app;

