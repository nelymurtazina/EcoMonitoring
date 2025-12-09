import { WebSocketMessage, PriceUpdate } from '../types/asset.types';

type MessageHandler = (updates: PriceUpdate[]) => void;
type ConnectionHandler = (connected: boolean) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private messageHandlers: MessageHandler[] = [];
  private connectionHandlers: ConnectionHandler[] = [];
  private shouldReconnect = true;

  connect() {
    const wsUrl = import.meta.env.VITE_WS_URL || `ws://localhost:5000/ws/prices`;
    
    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket подключен');
        this.reconnectAttempts = 0;
        this.notifyConnectionHandlers(true);
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          if (message.type === 'price_update' && message.data) {
            this.notifyMessageHandlers(message.data);
          } else if (message.type === 'connected') {
            console.log('Подключение подтверждено сервером');
          }
        } catch (error) {
          console.error('Ошибка при обработке сообщения WebSocket:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket ошибка:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket отключен');
        this.notifyConnectionHandlers(false);
        this.ws = null;

        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Попытка переподключения ${this.reconnectAttempts}/${this.maxReconnectAttempts}...`);
          setTimeout(() => this.connect(), this.reconnectDelay);
        }
      };
    } catch (error) {
      console.error('Ошибка при создании WebSocket:', error);
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  subscribe(handler: MessageHandler) {
    this.messageHandlers.push(handler);
  }

  unsubscribe(handler: MessageHandler) {
    this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
  }

  onConnectionChange(handler: ConnectionHandler) {
    this.connectionHandlers.push(handler);
  }

  private notifyMessageHandlers(updates: PriceUpdate[]) {
    this.messageHandlers.forEach(handler => handler(updates));
  }

  private notifyConnectionHandlers(connected: boolean) {
    this.connectionHandlers.forEach(handler => handler(connected));
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const websocketService = new WebSocketService();

