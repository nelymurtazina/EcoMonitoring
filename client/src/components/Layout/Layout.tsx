import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className={styles.layout}>
      <nav className={styles.navbar}>
        <div className={styles.navbarContent}>
          <div className={styles.logo}>
            <Link to="/dashboard">EcoMonitor</Link>
          </div>
          <ul className={styles.navLinks}>
            <li>
              <Link
                to="/dashboard"
                className={location.pathname === '/dashboard' ? styles.active : ''}
              >
                Обзор
              </Link>
            </li>
            <li>
              <Link
                to="/portfolio"
                className={location.pathname === '/portfolio' ? styles.active : ''}
              >
                Наблюдения
              </Link>
            </li>
            <li>
              <Link
                to="/settings"
                className={location.pathname === '/settings' ? styles.active : ''}
              >
                Настройки
              </Link>
            </li>
          </ul>
          <div className={styles.userSection}>
            <span className={styles.userEmail}>{user?.email}</span>
            <button onClick={handleLogout} className={styles.logoutButton}>
              Выйти
            </button>
          </div>
        </div>
      </nav>
      <main className={styles.main}>{children}</main>
    </div>
  );
};

export default Layout;



