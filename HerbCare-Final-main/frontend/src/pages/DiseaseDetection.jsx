import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { 
  Upload, 
  X, 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  BrainCircuit
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DiseaseDetection = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyzeDisease = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.classifyPlant(selectedFile);
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: '2rem', transition: 'all 0.5s ease' }}>
        
        {/* Upload Section */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Upload size={20} color="var(--primary)" /> Plant Disease Scanner
          </h3>

          {!previewUrl ? (
            <div 
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                processFile(e.dataTransfer.files[0]);
              }}
              style={{ 
                border: '2px dashed var(--border)', 
                borderRadius: '16px', 
                padding: '4rem 2rem', 
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'border-color 0.3s',
                background: 'var(--surface-hover)'
              }}
            >
              <div style={{ marginBottom: '1rem', color: 'var(--primary)' }}>
                <Upload size={48} />
              </div>
              <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Click or drag & drop</p>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>Supports JPG, PNG (Max 5MB)</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                hidden 
              />
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              <img 
                src={previewUrl} 
                alt="Preview" 
                style={{ width: '100%', borderRadius: '12px', display: 'block', maxHeight: '400px', objectFit: 'cover' }} 
              />
              <button 
                onClick={clearSelection}
                style={{ 
                  position: 'absolute', 
                  top: '10px', 
                  right: '10px', 
                  background: 'rgba(0,0,0,0.5)', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '50%', 
                  padding: '5px',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
              
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                <button 
                  onClick={analyzeDisease}
                  disabled={loading}
                  style={{ 
                    flex: 1,
                    padding: '0.875rem', 
                    background: 'var(--primary)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '10px', 
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  {loading ? 'Analyzing...' : <><Search size={18} /> Analyze Disease</>}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px', background: '#fee2e2', color: '#b91c1c', fontSize: '0.9rem', display: 'flex', gap: '0.5rem' }}>
              <AlertTriangle size={18} /> {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card" 
              style={{ padding: '2rem' }}
            >
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BrainCircuit size={20} color="var(--primary)" /> Analysis Result
              </h3>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{result.plant_type}</h4>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '20px', 
                    fontSize: '0.875rem', 
                    fontWeight: '600',
                    background: result.is_healthy ? '#d1fae5' : '#fee2e2',
                    color: result.is_healthy ? '#059669' : '#b91c1c'
                  }}>
                    {result.is_healthy ? 'Healthy' : 'Diseased'}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>
                  {result.is_healthy ? 'No disease detected' : result.disease_name}
                </p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>AI Confidence</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700' }}>{result.confidence_pct}%</span>
                </div>
                <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'var(--primary)', width: `${result.confidence_pct}%` }} />
                </div>
              </div>

              {result.gradcam_image && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Info size={14} /> Grad-CAM Explanation
                  </p>
                  <img 
                    src={result.gradcam_image} 
                    alt="Grad-CAM" 
                    style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--border)' }} 
                  />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>
                    Highlighted areas indicate regions the AI focused on.
                  </p>
                </div>
              )}

              {result.advice_hints && result.advice_hints.length > 0 && (
                <div>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Care Tips:</p>
                  <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {result.advice_hints.map((hint, idx) => (
                      <li key={idx} style={{ marginBottom: '0.4rem' }}>{hint}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default DiseaseDetection;
