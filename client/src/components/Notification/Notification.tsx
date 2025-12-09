import React, { useState, useEffect } from 'react';
import { useAssets } from '../../contexts/AssetsContext';
import styles from './Notification.module.css';

interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  timestamp: Date;
}

const Notification: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { wsConnected, error } = useAssets();

  useEffect(() => {
    if (!wsConnected) {
      addNotification('WebSocket отключен', 'warning');
    } else {
      addNotification('WebSocket подключен', 'success');
    }
  }, [wsConnected]);

  useEffect(() => {
    if (error) {
      addNotification(error, 'error');
    }
  }, [error]);

  const addNotification = (message: string, type: Notification['type'] = 'info') => {
    const notification: Notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date()
    };

    setNotifications((prev) => [...prev, notification]);

    setTimeout(() => {
      removeNotification(notification.id);
    }, 5000);
  };

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className={styles.notifications}>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`${styles.notification} ${styles[notification.type]}`}
          onClick={() => removeNotification(notification.id)}
        >
          <span className={styles.message}>{notification.message}</span>
          <button className={styles.close}>&times;</button>
        </div>
      ))}
    </div>
  );
};

export default Notification;



