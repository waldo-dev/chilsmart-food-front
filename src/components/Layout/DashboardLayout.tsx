import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './DashboardLayout.css';

interface DashboardLayoutProps {
  children: ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const menuItems = [
    { path: '/pos', label: 'POS', icon: '🛒', roles: ['admin', 'cajero'] },
    { path: '/products', label: 'Productos', icon: '🍕', roles: ['admin'] },
    { path: '/combos', label: 'Combos', icon: '📦', roles: ['admin'] },
    { path: '/events', label: 'Eventos', icon: '🎉', roles: ['admin'] },
    { path: '/sales', label: 'Ventas', icon: '💰', roles: ['admin', 'cajero'] },
    { path: '/reports', label: 'Reportes', icon: '📊', roles: ['admin'] },
    { path: '/cash-register', label: 'Caja', icon: '💵', roles: ['admin', 'cajero'] },
    { path: '/customers', label: 'Clientes', icon: '👥', roles: ['admin'] },
    { path: '/users', label: 'Usuarios', icon: '👤', roles: ['admin'] },
  ].filter(item => user && item.roles.includes(user.role));

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="logo">🍕 Pigzas</h1>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.name || user?.email}</span>
            <span className="user-role">{user?.role === 'admin' ? 'Administrador' : 'Cajero'}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

