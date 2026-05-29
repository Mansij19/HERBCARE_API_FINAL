import React, { useState } from 'react';
import { Leaf, Info, Pill, PlusCircle, AlertTriangle, ChevronDown } from 'lucide-react';
import { herbalBenefits } from '../data/herbalBenefits';
import { motion, AnimatePresence } from 'framer-motion';

const HerbalRemedy = () => {
  const [selectedPlant, setSelectedPlant] = useState(Object.keys(herbalBenefits)[0]);
  
  const plantsList = Object.entries(herbalBenefits).map(([key, data]) => ({
    id: key,
    name: data.plantName
  }));

  const data = herbalBenefits[selectedPlant];

  return (
    <div className="animate-fade-in" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-primary)' }}>
          Herbal Remedy Encyclopedia
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.6' }}>
          Explore natural healing powers and traditional medicine. Select a plant from the dropdown below to discover its medicinal uses, health benefits, and home remedies.
        </p>
        
        <div style={{ marginTop: '2rem', position: 'relative', width: '300px' }}>
          <select 
            value={selectedPlant}
            onChange={(e) => setSelectedPlant(e.target.value)}
            style={{
              width: '100%',
              padding: '1rem 1.5rem',
              appearance: 'none',
              background: 'var(--surface-hover)',
              border: '2px solid var(--border)',
              borderRadius: '12px',
              color: 'var(--text-primary)',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {plantsList.map(plant => (
              <option key={plant.id} value={plant.id}>{plant.name}</option>
            ))}
          </select>
          <ChevronDown style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-secondary)' }} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={selectedPlant}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          style={{ 
            background: 'var(--surface)', 
            borderRadius: '24px', 
            padding: '3rem',
            border: '1px solid var(--border)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <div style={{ padding: '1rem', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.1)' }}>
              <Leaf size={36} color="var(--primary)" />
            </div>
            <div>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: 0 }}>{data.plantName}</h2>
              <p style={{ fontSize: '1.1rem', color: 'var(--primary)', fontStyle: 'italic', margin: '0.25rem 0 0 0' }}>{data.scientificName}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
            
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: '700', marginBottom: '1.25rem', fontSize: '1.25rem' }}>
                <Info size={24} /> Health Benefits
              </h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {data.healthBenefits.map((benefit, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.5' }}>
                    <span style={{ color: '#10b981', flexShrink: 0, fontSize: '1.2rem' }}>•</span> {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6', fontWeight: '700', marginBottom: '1.25rem', fontSize: '1.25rem' }}>
                <Pill size={24} /> Medicinal Uses
              </h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {data.medicinalUses.map((use, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.5' }}>
                    <span style={{ color: '#3b82f6', flexShrink: 0, fontSize: '1.2rem' }}>•</span> {use}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ background: 'rgba(139, 92, 246, 0.05)', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.2)', marginBottom: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#8b5cf6', fontWeight: '700', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
              <PlusCircle size={24} /> Home Remedies
            </h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {data.homeRemedies.map((remedy, idx) => (
                <li key={idx} style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', color: 'var(--text-primary)', fontSize: '1.05rem', lineHeight: '1.6' }}>
                  <div style={{ background: '#8b5cf6', color: 'white', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.9rem', fontWeight: 'bold' }}>
                    {idx + 1}
                  </div>
                  {remedy}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', fontWeight: '700', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
              <AlertTriangle size={24} /> Precautions
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, marginBottom: '1.5rem' }}>
              {data.precautions.map((precaution, idx) => (
                <li key={idx} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-primary)', fontSize: '1rem', lineHeight: '1.5' }}>
                  <span style={{ color: '#ef4444', flexShrink: 0, fontSize: '1.2rem' }}>⚠</span> {precaution}
                </li>
              ))}
            </ul>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', fontStyle: 'italic', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', margin: 0 }}>
              Medical Disclaimer: Home remedies are for informational purposes only and are not a substitute for professional medical advice.
            </p>
          </div>

        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default HerbalRemedy;
