import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // When token changes, store in local storage and fetch user profile
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        localStorage.removeItem('token');
        setLoading(false);
        return;
      }
      
      try {
        localStorage.setItem('token', token);
        const data = await api.getCurrentUser();
        setUser(data.data);
      } catch (err) {
        console.error('Failed to fetch user:', err);
        // If token is invalid, clear it
        if (err.message.includes('401') || err.message.includes('Unauthorized') || err.message.includes('validate credentials')) {
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const data = await api.login(email, password);
      setToken(data.access_token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const register = async (fullName, email, password) => {
    try {
      const data = await api.register(fullName, email, password);
      if (data && data.status === 'otp_sent') {
        return { success: true, otpSent: true, email: data.email };
      }
      setToken(data.access_token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const verifyOtp = async (email, otp) => {
    try {
      const data = await api.verifyOtp(email, otp);
      setToken(data.access_token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const resendOtp = async (email) => {
    try {
      await api.resendOtp(email);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, register, verifyOtp, resendOtp, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
