import React, { useState } from 'react';
import styles from './Notification.module.css';

interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  timestamp: Date;
}

const Notification: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  if (notifications.length === 0) {
    return null;
  }

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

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



