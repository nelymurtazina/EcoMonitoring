# Система Live-мониторинга финансовых активов

Веб-приложение для отслеживания котировок финансовых активов в реальном времени.

## Технологический стек

### Клиент
- React 18
- TypeScript
- CSS Modules
- Axios

### Сервер
- Node.js
- Express.js
- TypeScript
- Sequelize ORM
- PostgreSQL
- WebSocket
- JWT
- Redis (кэширование)

## Структура проекта

```
project/
├── client/          # React приложение
├── server/          # Node.js сервер
└── README.md
```

## Установка и запуск

1. Установите все зависимости:
```bash
npm run install:all
```

2. Настройте переменные окружения (см. инструкции ниже)

3. Запустите сервер и клиент одновременно:
```bash
npm run dev
```

Или по отдельности:
```bash
npm run dev:server  # только сервер
npm run dev:client  # только клиент
```

## Документация по настройке

См. файлы:
- `server/SETUP_DATABASE.md` - инструкции по настройке PostgreSQL
- `server/SETUP_ENV.md` - инструкции по настройке переменных окружения
- `client/SETUP.md` - инструкции по настройке клиента



