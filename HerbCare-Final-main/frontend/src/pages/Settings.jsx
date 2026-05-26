import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { 
  Sun, 
  Moon, 
  Monitor, 
  Bell, 
  Lock, 
  User, 
  Globe, 
  Shield,
  Palette
} from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();

  const settingsSections = [
    {
      title: 'Appearance',
      icon: Palette,
      options: [
        { 
          label: 'Theme Mode', 
          desc: 'Switch between light and dark mode',
          action: (
            <div style={{ display: 'flex', background: 'var(--surface-hover)', borderRadius: '10px', padding: '0.25rem' }}>
              <button 
                onClick={() => theme === 'dark' && toggleTheme()}
                style={{ 
                  padding: '0.5rem 1rem', 
                  border: 'none', 
                  borderRadius: '8px', 
                  background: theme === 'light' ? 'var(--surface)' : 'transparent',
                  color: theme === 'light' ? 'var(--primary)' : 'var(--text-tertiary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: '600',
                  boxShadow: theme === 'light' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                <Sun size={18} /> Light
              </button>
              <button 
                onClick={() => theme === 'light' && toggleTheme()}
                style={{ 
                  padding: '0.5rem 1rem', 
                  border: 'none', 
                  borderRadius: '8px', 
                  background: theme === 'dark' ? 'var(--surface)' : 'transparent',
                  color: theme === 'dark' ? 'var(--primary)' : 'var(--text-tertiary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: '600',
                  boxShadow: theme === 'dark' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                <Moon size={18} /> Dark
              </button>
            </div>
          )
        },
        { 
          label: 'Accent Color', 
          desc: 'Change the primary color of the dashboard',
          action: (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'].map(color => (
                <div key={color} style={{ 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '50%', 
                  background: color, 
                  cursor: 'pointer',
                  border: color === '#10b981' ? '2px solid white' : 'none',
                  boxShadow: '0 0 0 1px #e5e7eb'
                }} />
              ))}
            </div>
          )
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      options: [
        { label: 'Push Notifications', desc: 'Get alerts for high disease risk', action: <input type="checkbox" defaultChecked /> },
        { label: 'Weather Alerts', desc: 'Weekly weather summary emails', action: <input type="checkbox" /> }
      ]
    },
    {
      title: 'Privacy & Security',
      icon: Shield,
      options: [
        { label: 'Data Persistence', desc: 'Save scan history locally', action: <input type="checkbox" defaultChecked /> },
        { label: 'Anonymous Analytics', desc: 'Help improve our ML models', action: <input type="checkbox" defaultChecked /> }
      ]
    }
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px' }}>
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          borderRadius: '50%', 
          background: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '2rem',
          fontWeight: 'bold'
        }}>
          AU
        </div>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Admin User</h2>
          <p style={{ color: 'var(--text-tertiary)' }}>admin@herbcare.pro · Pro Member</p>
          <button style={{ 
            marginTop: '0.75rem', 
            padding: '0.4rem 1rem', 
            borderRadius: '6px', 
            border: '1px solid var(--border)', 
            background: 'var(--surface)',
            fontSize: '0.875rem',
            cursor: 'pointer'
          }}>
            Edit Profile
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {settingsSections.map((section, idx) => (
          <div key={idx}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <section.icon size={20} color="var(--primary)" /> {section.title}
            </h3>
            <div className="glass-card" style={{ padding: '0.5rem' }}>
              {section.options.map((option, oidx) => (
                <div key={oidx} style={{ 
                  padding: '1.25rem', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  borderBottom: oidx === section.options.length - 1 ? 'none' : '1px solid var(--border)'
                }}>
                  <div>
                    <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{option.label}</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>{option.desc}</p>
                  </div>
                  <div>
                    {option.action}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
        <button style={{ 
          padding: '0.75rem 1.5rem', 
          borderRadius: '10px', 
          border: '1px solid var(--border)', 
          background: 'transparent',
          color: 'var(--text-secondary)',
          fontWeight: '600',
          cursor: 'pointer'
        }}>
          Discard Changes
        </button>
        <button style={{ 
          padding: '0.75rem 2rem', 
          borderRadius: '10px', 
          border: 'none', 
          background: 'var(--primary)',
          color: 'white',
          fontWeight: '600',
          cursor: 'pointer'
        }}>
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
