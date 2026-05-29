import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DiseaseDetection from './pages/DiseaseDetection';
import WeatherForecast from './pages/WeatherForecast';
import PlantAdvisory from './pages/PlantAdvisory';
import Chatbot from './pages/Chatbot';
import Settings from './pages/Settings';
import HerbalRemedy from './pages/HerbalRemedy';
import StoreFront from './pages/Store/StoreFront';
import ProductDetails from './pages/Store/ProductDetails';
import Cart from './pages/Store/Cart';
import Checkout from './pages/Store/Checkout';
import { CartProvider } from './context/CartContext';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <CartProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected layout — redirects to /login if not authenticated */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="disease-detection" element={<DiseaseDetection />} />
              <Route path="weather" element={<WeatherForecast />} />
              <Route path="advisory" element={<PlantAdvisory />} />
              <Route path="chatbot" element={<Chatbot />} />
              <Route path="herbal-remedy" element={<HerbalRemedy />} />
              <Route path="store" element={<StoreFront />} />
              <Route path="store/product/:id" element={<ProductDetails />} />
              <Route path="store/cart" element={<Cart />} />
              <Route path="store/checkout" element={<Checkout />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
