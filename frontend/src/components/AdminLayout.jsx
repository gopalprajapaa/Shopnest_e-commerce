import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../styles/admin.css';

const AdminLayout = ({ children }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const currentPath = location.pathname;

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: '📊' },
    { name: 'Manage Products', path: '/admin/products', icon: '📦' },
    { name: 'Manage Orders', path: '/admin/orders', icon: '🛒' },
    { name: 'User Directory', path: '/admin/users', icon: '👥' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar Panel */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-menu">
          <div className="admin-sidebar-header">
            <h3 className="admin-sidebar-title">ShopNest</h3>
            <p className="admin-sidebar-subtitle">Control Center</p>
          </div>
          
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {menuItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path} 
                className={`admin-menu-link ${currentPath === item.path ? 'active' : ''}`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          {user && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
              <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 'bold', margin: 0 }}>{user.name}</p>
              <p style={{ color: '#a1a1aa', fontSize: '0.75rem', margin: 0 }}>{user.email}</p>
            </div>
          )}
          <Link 
            to="/" 
            className="admin-menu-link" 
            style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', textAlign: 'center', justifyContent: 'center' }}
          >
            🏠 Return to Store
          </Link>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="admin-main-content">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;
