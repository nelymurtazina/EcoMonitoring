import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './Settings.module.css';

const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [notifications, setNotifications] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      setMessage('Настройки сохранены');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Ошибка при сохранении настроек');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.settings}>
      <header className={styles.header}>
        <h1>Настройки</h1>
      </header>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>Профиль</h2>
          <div className={styles.field}>
            <label>Email</label>
            <input type="email" value={user?.email || ''} disabled />
          </div>
        </section>

        <section className={styles.section}>
          <h2>Обновление данных</h2>
          <div className={styles.field}>
            <label>Интервал обновления (секунды)</label>
            <input
              type="number"
              min="10"
              max="300"
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
            />
            <span className={styles.hint}>
              Рекомендуется: 10-30 секунд (текущее: {refreshInterval}с)
            </span>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Уведомления</h2>
          <div className={styles.field}>
            <label>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
              />
              Включить уведомления
            </label>
          </div>
        </section>

        {message && (
          <div className={`${styles.message} ${message.includes('Ошибка') ? styles.error : styles.success}`}>
            {message}
          </div>
        )}

        <div className={styles.actions}>
          <button onClick={handleSave} disabled={saving} className={styles.saveButton}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Выйти
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;



