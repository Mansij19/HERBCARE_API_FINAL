import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ toggleSidebar, isSidebarOpen }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  const getUserInitials = (name) => {
    if (!name) return 'HC';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getPageTitle = (path) => {
    if (path.startsWith('/store/product')) return '🌿 Product Details';
    if (path.startsWith('/store/checkout')) return '💳 Checkout';
    if (path.startsWith('/store/cart')) return '🛒 Your Cart';
    if (path.startsWith('/store')) return '🛒 HerbCare Store';
    switch (path) {
      case '/': return 'Dashboard Overview';
      case '/disease-detection': return 'Disease Detection';
      case '/weather': return 'Weather Forecast';
      case '/advisory': return 'Plant Advisory';
      case '/chatbot': return 'AI Plant Doctor';
      case '/herbal-remedy': return '🌿 Herbal Remedy';
      case '/settings': return 'Settings';
      default: return 'HerbCare';
    }
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <Menu size={20} />
        </button>
        <h1 className="page-title">{getPageTitle(location.pathname)}</h1>
      </div>

      <div className="nav-right">
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
          <input 
            type="text" 
            placeholder="Search..." 
            style={{ 
              padding: '0.5rem 1rem 0.5rem 2.2rem', 
              borderRadius: '8px', 
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              width: '200px'
            }} 
          />
        </div>
        
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.full_name || 'HerbCare User'}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{user?.email || 'herbcare.pro'}</p>
          </div>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '50%', 
            background: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '0.875rem'
          }}>
            {getUserInitials(user?.full_name)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
