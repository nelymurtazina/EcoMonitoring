import { WebSocketServer, WebSocket } from 'ws';

let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

export const initializeWebSocket = (server: any) => {
  wss = new WebSocketServer({ 
    server,
    path: '/ws/prices'
  });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Новое WebSocket подключение');
    clients.add(ws);

    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Подключение к серверу обновлений установлено'
    }));

    ws.on('close', () => {
      console.log('WebSocket подключение закрыто');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket ошибка:', error);
      clients.delete(ws);
    });

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log('📨 Получено сообщение от клиента:', data);
      
        if (data.type === 'subscribe') {
          ws.send(JSON.stringify({
            type: 'subscribed',
            message: 'Подписка активна'
          }));
        }
      } catch (error) {
        console.error('Ошибка при обработке сообщения:', error);
      }
    });
  });

  console.log('WebSocket сервер запущен на /ws/prices');
};

export const broadcastPriceUpdate = (updates: any[]) => {
  if (!wss || clients.size === 0) {
    return;
  }

  const message = JSON.stringify({
    type: 'price_update',
    data: updates,
    timestamp: new Date().toISOString()
  });

  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(message);
      } catch (error) {
        console.error('Ошибка при отправке сообщения клиенту:', error);
        clients.delete(client);
      }
    }
  });
};

export const getConnectedClientsCount = () => {
  return clients.size;
};



