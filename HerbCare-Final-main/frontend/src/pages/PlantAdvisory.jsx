import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Leaf, 
  Droplets, 
  Sprout, 
  ShieldCheck, 
  Lightbulb,
  Search,
  Check
} from 'lucide-react';
import { motion } from 'framer-motion';

const PlantAdvisory = () => {
  const [city, setCity] = useState('Indore');
  const [loading, setLoading] = useState(false);
  const [advisory, setAdvisory] = useState(null);
  const [suitability, setSuitability] = useState([]);
  const [error, setError] = useState(null);

  const fetchAdvisory = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    try {
      const [advRes, suitRes] = await Promise.all([
        api.generateAdvisory(city),
        api.getSuitability(city)
      ]);
      setAdvisory(advRes.data.advisory);
      setSuitability(suitRes.recommendations);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisory();
  }, []);

  const categories = [
    { key: 'watering', icon: Droplets, title: 'Watering Guide', color: '#3b82f6' },
    { key: 'fertilizer', icon: Sprout, title: 'Fertilizer Plan', color: '#10b981' },
    { key: 'disease_prevention', icon: ShieldCheck, title: 'Prevention', color: '#8b5cf6' },
    { key: 'general', icon: Lightbulb, title: 'General Tips', color: '#f59e0b' },
  ];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Leaf size={24} color="var(--primary)" /> Smart Plant Advisory
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Personalized care recommendations based on environment</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchAdvisory()}
            placeholder="Enter city..."
            style={{ 
              padding: '0.75rem 1rem', 
              borderRadius: '10px', 
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              width: '200px'
            }}
          />
          <button 
            onClick={fetchAdvisory}
            disabled={loading}
            style={{ 
              padding: '0.75rem 1.25rem', 
              background: 'var(--primary)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '10px',
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Updating...' : 'Update'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        {/* Advisory Content */}
        <div>
          {advisory && (
            <>
              <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', background: 'linear-gradient(to right, rgba(16, 185, 129, 0.05), rgba(59, 130, 246, 0.05))' }}>
                <h3 style={{ marginBottom: '1rem', fontWeight: '700' }}>Care Summary</h3>
                <p style={{ lineHeight: '1.7', color: 'var(--text-secondary)' }}>{advisory.summary}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {categories.map((cat) => {
                  const items = advisory.categories[cat.key] || [];
                  if (items.length === 0) return null;
                  return (
                    <div key={cat.key} className="glass-card" style={{ padding: '1.5rem' }}>
                      <h4 style={{ 
                        color: cat.color, 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.6rem', 
                        marginBottom: '1rem',
                        fontWeight: '700'
                      }}>
                        <cat.icon size={20} /> {cat.title}
                      </h4>
                      <ul style={{ listStyle: 'none', padding: 0 }}>
                        {items.map((item, idx) => (
                          <li key={idx} style={{ 
                            display: 'flex', 
                            gap: '0.75rem', 
                            marginBottom: '0.75rem', 
                            fontSize: '0.9rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.4'
                          }}>
                            <Check size={16} style={{ marginTop: '2px', flexShrink: 0, color: 'var(--primary)' }} />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Suitability / Recommendations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sprout size={20} color="var(--primary)" /> Best Plants for {city}
          </h3>
          
          {suitability.map((plant, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ x: 5 }}
              className="glass-card" 
              style={{ padding: '1.25rem', borderLeft: `4px solid ${plant.suitability_pct > 80 ? '#10b981' : '#f59e0b'}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h4 style={{ fontWeight: '700' }}>{plant.name}</h4>
                <span style={{ fontWeight: '800', color: plant.suitability_pct > 80 ? '#059669' : '#d97706' }}>
                  {plant.suitability_pct}%
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '0.75rem' }}>{plant.description}</p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {plant.reasons.slice(0, 2).map((reason, ridx) => (
                  <span key={ridx} style={{ 
                    fontSize: '0.7rem', 
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '4px', 
                    background: 'var(--surface-hover)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)'
                  }}>
                    {reason}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}

          <div className="glass-card" style={{ padding: '1.5rem', background: 'var(--primary)', color: 'white' }}>
            <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lightbulb size={18} /> Pro Tip
            </h4>
            <p style={{ fontSize: '0.85rem', opacity: 0.9, lineHeight: '1.5' }}>
              Ensure proper drainage in your pots to avoid root rot during high rainfall periods predicted in the coming week.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantAdvisory;
