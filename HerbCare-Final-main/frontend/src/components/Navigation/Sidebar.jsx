import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { 
  LayoutDashboard, 
  ScanSearch, 
  CloudSun, 
  Leaf, 
  MessageSquare, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  HeartPulse,
  ShoppingBag
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/disease-detection', icon: ScanSearch, label: 'Disease Detection' },
    { path: '/weather', icon: CloudSun, label: 'Weather Forecast' },
    { path: '/advisory', icon: Leaf, label: 'Plant Advisory' },
    { path: '/chatbot', icon: MessageSquare, label: 'AI Chatbot' },
    { path: '/herbal-remedy', icon: HeartPulse, label: 'Herbal Remedy' },
    { path: '/store', icon: ShoppingBag, label: 'Store', badge: cartCount },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'expanded' : 'collapsed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Leaf size={28} />
          <span className="nav-label">HerbCare</span>
        </div>
      </div>
      
      <nav className="nav-list">
        {menuItems.map((item) => (
          <div key={item.path} className="nav-item">
            <NavLink 
              to={item.path} 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <div style={{ position: 'relative' }}>
                <item.icon className="nav-icon" size={22} />
                {item.badge > 0 && (
                  <span style={{ position: 'absolute', top: '-6px', right: '-8px', background: '#ef4444', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.65rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          </div>
        ))}
      </nav>

      <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
        <button className="nav-link" onClick={handleLogout} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}>
          <LogOut size={22} />
          <span className="nav-label">Logout</span>
        </button>
        <button className="nav-link" onClick={toggleSidebar} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', marginTop: '0.5rem' }}>
          {isOpen ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
          <span className="nav-label">Collapse</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
