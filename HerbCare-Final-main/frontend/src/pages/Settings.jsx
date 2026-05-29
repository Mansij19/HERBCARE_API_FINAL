import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Sun,
  Moon,
  Bell,
  Shield,
  Palette,
  X,
  Check,
  Loader
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, token } = useAuth();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', email: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);
  const [editError, setEditError] = useState('');

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const openEditModal = () => {
    setEditForm({
      full_name: user?.full_name || user?.name || '',
      email: user?.email || ''
    });
    setEditError('');
    setEditSuccess(false);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');
    try {
      await api.updateProfile({ full_name: editForm.full_name });
      setEditSuccess(true);
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess(false);
        // Refresh the page to reload user data from context
        window.location.reload();
      }, 1200);
    } catch (err) {
      setEditError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  const displayName = user?.full_name || user?.name || 'User';
  const displayEmail = user?.email || '';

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
                  boxShadow: theme === 'light' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.2s'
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
                  boxShadow: theme === 'dark' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                <Moon size={18} /> Dark
              </button>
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
      {/* Profile Card */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), #059669)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '1.75rem',
          fontWeight: 'bold',
          flexShrink: 0,
          boxShadow: '0 4px 16px rgba(16,185,129,0.3)'
        }}>
          {getInitials(displayName)}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>{displayName}</h2>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>{displayEmail} · Pro Member</p>
          <button
            onClick={openEditModal}
            style={{
              marginTop: '0.75rem',
              padding: '0.4rem 1.1rem',
              borderRadius: '6px',
              border: '1px solid var(--primary)',
              background: 'transparent',
              color: 'var(--primary)',
              fontSize: '0.875rem',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.target.style.background = 'var(--primary)'; e.target.style.color = 'white'; }}
            onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--primary)'; }}
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Settings Sections */}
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
                  <div>{option.action}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Save Buttons */}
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

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '1rem'
            }}
            onClick={(e) => { if (e.target === e.currentTarget) setIsEditModalOpen(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-card"
              style={{
                width: '100%',
                maxWidth: '440px',
                padding: '2rem',
                position: 'relative'
              }}
            >
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Edit Profile</h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  style={{
                    background: 'var(--surface-hover)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)'
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Avatar Preview */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.75rem' }}>
                <div style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary), #059669)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 16px rgba(16,185,129,0.3)'
                }}>
                  {getInitials(editForm.full_name || displayName)}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                    placeholder="Enter your full name"
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      background: 'var(--surface-hover)',
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    disabled
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      background: 'var(--surface-hover)',
                      color: 'var(--text-tertiary)',
                      fontSize: '0.95rem',
                      cursor: 'not-allowed',
                      boxSizing: 'border-box'
                    }}
                  />
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '0.35rem' }}>
                    Email cannot be changed
                  </p>
                </div>

                {editError && (
                  <p style={{ color: '#ef4444', fontSize: '0.875rem', padding: '0.5rem 0.75rem', background: 'rgba(239,68,68,0.1)', borderRadius: '6px' }}>
                    {editError}
                  </p>
                )}

                {editSuccess && (
                  <p style={{ color: '#10b981', fontSize: '0.875rem', padding: '0.5rem 0.75rem', background: 'rgba(16,185,129,0.1)', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Check size={16} /> Profile updated successfully!
                  </p>
                )}

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading || editSuccess}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: editSuccess ? '#10b981' : 'var(--primary)',
                      color: 'white',
                      fontWeight: '600',
                      cursor: editLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      opacity: editLoading ? 0.8 : 1,
                      transition: 'all 0.2s'
                    }}
                  >
                    {editLoading ? (
                      <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</>
                    ) : editSuccess ? (
                      <><Check size={16} /> Saved!</>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;
