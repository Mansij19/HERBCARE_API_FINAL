import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Sparkles, TrendingUp, Star } from 'lucide-react';
import { products, storeCategories } from '../../data/products';
import { herbalBenefits } from '../../data/herbalBenefits';
import ProductCard from '../../components/Store/ProductCard';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

const StoreFront = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const { cartCount } = useCart();
  const navigate = useNavigate();

  // Plant-based recommendations
  const detectedPlant = localStorage.getItem('detectedPlant');
  const plantData = detectedPlant ? herbalBenefits[detectedPlant] : null;
  const recommendedProducts = detectedPlant
    ? products.filter(p => p.tags.includes(detectedPlant))
    : [];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [search, activeCategory]);

  const featured = products.filter(p => p.rating >= 4.8);
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4);

  return (
    <div className="animate-fade-in">
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(59,130,246,0.1) 100%)',
        borderRadius: '24px',
        padding: '3rem',
        marginBottom: '2.5rem',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--border)'
      }}>
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ maxWidth: '600px', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '20px', padding: '0.3rem 1rem', marginBottom: '1rem' }}>
            <Sparkles size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>HerbCare Exclusive Store</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '0.75rem', lineHeight: '1.2' }}>
            Your Green <span style={{ color: 'var(--primary)' }}>Paradise</span> Awaits 🌿
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            Discover premium seeds, plants, tools, and herbal products curated for your gardening journey.
          </p>
          <button
            onClick={() => navigate('/store/cart')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '12px', padding: '0.75rem 1.5rem', fontWeight: '700', cursor: 'pointer', fontSize: '1rem' }}
          >
            <ShoppingCart size={20} /> View Cart {cartCount > 0 && `(${cartCount})`}
          </button>
        </div>
      </div>

      {/* Search + Category Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '250px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            placeholder="Search plants, seeds, tools..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '0.85rem 1rem 0.85rem 3rem',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '12px', color: 'var(--text-primary)', fontSize: '1rem',
              outline: 'none', boxSizing: 'border-box'
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {storeCategories.map(cat => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.6rem 1.2rem', borderRadius: '20px', fontWeight: '600',
                fontSize: '0.85rem', cursor: 'pointer', border: 'none',
                background: activeCategory === cat ? 'var(--primary)' : 'var(--surface-hover)',
                color: activeCategory === cat ? 'white' : 'var(--text-secondary)',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Plant Recommendations */}
      <AnimatePresence>
        {recommendedProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ marginBottom: '2.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <Sparkles size={22} color="#f59e0b" />
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>
                Recommended for your <span style={{ color: 'var(--primary)' }}>{plantData?.plantName}</span>
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {recommendedProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Featured Products */}
      {activeCategory === 'All' && search === '' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <Star size={22} color="#f59e0b" fill="#f59e0b" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Featured Products</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={22} color="#ef4444" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Best Sellers</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            {bestSellers.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      )}

      {/* Browse / Search Results */}
      {(activeCategory !== 'All' || search !== '') && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>
              {activeCategory !== 'All' ? activeCategory : 'Search Results'}
              <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: '400', marginLeft: '0.5rem' }}>
                ({filteredProducts.length} items)
              </span>
            </h2>
          </div>
          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              <Search size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p style={{ fontSize: '1.1rem' }}>No products found for "{search}"</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StoreFront;
