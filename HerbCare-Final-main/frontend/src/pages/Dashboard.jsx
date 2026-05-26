import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, 
  CloudRain, 
  Activity, 
  ShieldCheck, 
  ArrowRight,
  ScanSearch,
  MessageSquare,
  ThermometerSun
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [predStats, setPredStats] = useState({ total_predictions: '—', health_rate_pct: '—' });

  useEffect(() => {
    api.getAnalyticsSummary().catch(() => null).then(data => {
      if (data?.data) setPredStats(data.data);
    });
  }, []);

  const stats = [
    { label: 'Total Scans', value: predStats.total_predictions?.toString() || '—', icon: Activity, color: '#10b981' },
    { label: 'Health Rate', value: predStats.health_rate_pct !== '—' ? `${predStats.health_rate_pct}%` : '—', icon: ShieldCheck, color: '#3b82f6' },
    { label: 'AI Confidence', value: '98.2%', icon: Zap, color: '#f59e0b' },
    { label: 'System Status', value: 'Online', icon: CloudRain, color: '#8b5cf6' },
  ];

  const quickActions = [
    { 
      title: 'Scan Plant', 
      desc: 'Identify diseases using AI vision', 
      icon: ScanSearch, 
      path: '/disease-detection',
      color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    { 
      title: 'AI Doctor', 
      desc: 'Chat with herbal intelligence', 
      icon: MessageSquare, 
      path: '/chatbot',
      color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    },
    { 
      title: 'Weather', 
      desc: 'Check 7-day plant forecast', 
      icon: ThermometerSun, 
      path: '/weather',
      color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="glass-card" style={{ padding: '3rem', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)' }}>
        <div style={{ maxWidth: '800px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: '800' }}>
            Welcome back, <span style={{ color: 'var(--primary)' }}>{user?.full_name?.split(' ')[0] || 'Farmer'}</span> 🌿
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
            Your herbal intelligence dashboard is ready. Monitor your plant health, check real-time weather analytics, and consult with our AI Plant Doctor.
          </p>
          <button 
            onClick={() => navigate('/disease-detection')}
            style={{ 
              padding: '0.75rem 1.5rem', 
              background: 'var(--primary)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '10px', 
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            Start New Scan <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            whileHover={{ y: -5 }}
            className="glass-card" 
            style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
          >
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: `${stat.color}15`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>{stat.label}</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontWeight: '700' }}>Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {quickActions.map((action, idx) => (
          <motion.div 
            key={idx}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(action.path)}
            className="glass-card" 
            style={{ 
              padding: '2rem', 
              cursor: 'pointer', 
              position: 'relative', 
              overflow: 'hidden',
              height: '200px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end'
            }}
          >
            <div style={{ 
              position: 'absolute', 
              top: '1.5rem', 
              right: '1.5rem', 
              padding: '1rem', 
              borderRadius: '50%', 
              background: action.color,
              color: 'white'
            }}>
              <action.icon size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: '700' }}>{action.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{action.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
