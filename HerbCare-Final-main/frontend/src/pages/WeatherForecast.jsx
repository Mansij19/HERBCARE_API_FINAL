import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  CloudSun, 
  Search, 
  Wind, 
  Droplets, 
  Thermometer, 
  CloudRain,
  Activity,
  AlertCircle
} from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const WeatherForecast = () => {
  const [city, setCity] = useState('Indore');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchWeather = async (targetCity = city) => {
    if (!targetCity) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getWeatherForecast(targetCity);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') fetchWeather();
  };

  const chartData = data ? {
    labels: data.forecast_days.map(d => {
      const dt = new Date(d.date + 'T00:00:00');
      return dt.toLocaleDateString('en-US', { weekday: 'short' });
    }),
    datasets: [
      {
        label: 'Max Temp (°C)',
        data: data.forecast_days.map(d => d.temp_max),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Min Temp (°C)',
        data: data.forecast_days.map(d => d.temp_min),
        borderColor: '#3b82f6',
        backgroundColor: 'transparent',
        tension: 0.4,
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: 'var(--text-secondary)', font: { family: 'Inter' } }
      },
      tooltip: {
        backgroundColor: 'var(--surface)',
        titleColor: 'var(--text-primary)',
        bodyColor: 'var(--text-secondary)',
        borderColor: 'var(--border)',
        borderWidth: 1,
      }
    },
    scales: {
      y: {
        ticks: { color: 'var(--text-tertiary)' },
        grid: { color: 'var(--border)', drawBorder: false }
      },
      x: {
        ticks: { color: 'var(--text-tertiary)' },
        grid: { display: false }
      }
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CloudSun size={24} color="var(--primary)" /> Weather Analytics
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time 7-day plant weather forecast</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter city..."
            style={{ 
              padding: '0.75rem 1rem', 
              borderRadius: '10px', 
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              width: '240px'
            }}
          />
          <button 
            onClick={() => fetchWeather()}
            disabled={loading}
            style={{ 
              padding: '0.75rem 1.25rem', 
              background: 'var(--primary)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              opacity: loading ? 0.7 : 1
            }}
          >
            <Search size={18} /> {loading ? 'Fetching...' : 'Search'}
          </button>
        </div>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem', background: '#fee2e2', color: '#b91c1c', marginBottom: '2rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <AlertCircle size={20} /> {error}
        </div>
      )}

      {data && (
        <>
          {/* Stats Overview */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                <Thermometer size={24} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Avg Temp</p>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{data.stats.temp_avg?.toFixed(1)}°C</h4>
              </div>
            </div>
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                <Droplets size={24} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Humidity</p>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{data.stats.humidity_avg?.toFixed(0)}%</h4>
              </div>
            </div>
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                <CloudRain size={24} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Rainfall</p>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{data.stats.rainfall_sum?.toFixed(1)}mm</h4>
              </div>
            </div>
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                <Wind size={24} />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Wind Speed</p>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{data.stats.wind_speed_avg?.toFixed(1)}m/s</h4>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
            {/* Chart */}
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', fontWeight: '700' }}>Temperature Trends</h3>
              <div style={{ height: '350px' }}>
                {chartData && <Line data={chartData} options={chartOptions} />}
              </div>
            </div>

            {/* Stress Risk */}
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={20} color="#f59e0b" /> Stress Risk
              </h3>
              
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {Math.round(data.stress_prediction.risk_score)}<span style={{ fontSize: '1rem', color: 'var(--text-tertiary)' }}>/100</span>
                </div>
                <div style={{ 
                  display: 'inline-block', 
                  padding: '0.25rem 1rem', 
                  borderRadius: '20px', 
                  fontSize: '0.875rem', 
                  fontWeight: '600',
                  marginTop: '0.5rem',
                  background: data.stress_prediction.risk_score > 70 ? '#fee2e2' : '#d1fae5',
                  color: data.stress_prediction.risk_score > 70 ? '#b91c1c' : '#059669'
                }}>
                  {data.stress_prediction.stress_level} Stress Level
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span>Low Risk</span>
                  <span>{data.stress_prediction.probabilities.Low}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', marginBottom: '1rem', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#10b981', width: `${data.stress_prediction.probabilities.Low}%` }} />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span>Medium Risk</span>
                  <span>{data.stress_prediction.probabilities.Medium}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', marginBottom: '1rem', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#f59e0b', width: `${data.stress_prediction.probabilities.Medium}%` }} />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span>High Risk</span>
                  <span>{data.stress_prediction.probabilities.High}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#ef4444', width: `${data.stress_prediction.probabilities.High}%` }} />
                </div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-hover)', borderRadius: '12px', fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--text-secondary)' }}>
                <strong>🤖 AI Insight:</strong> {data.stress_prediction.explanation}
              </div>
            </div>
          </div>

          {/* Daily Cards */}
          <div style={{ marginTop: '2rem', overflowX: 'auto', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', minWidth: 'max-content' }}>
              {data.forecast_days.map((day, idx) => (
                <motion.div 
                  key={idx}
                  whileHover={{ y: -5 }}
                  className="glass-card" 
                  style={{ padding: '1.25rem', width: '160px', textAlign: 'center' }}
                >
                  <p style={{ fontWeight: '700', marginBottom: '0.5rem' }}>
                    {new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '1rem' }}>
                    {new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>
                    {day.description.toLowerCase().includes('rain') ? '🌧️' : day.description.toLowerCase().includes('cloud') ? '☁️' : '☀️'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                    <span>{day.temp_max}°</span>
                    <span style={{ color: 'var(--text-tertiary)', fontWeight: '400' }}>{day.temp_min}°</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>💧 {day.humidity}%</p>
                </motion.div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherForecast;
