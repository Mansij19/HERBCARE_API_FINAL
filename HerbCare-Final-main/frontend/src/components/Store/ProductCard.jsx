import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const inCart = cartItems.find(i => i.id === product.id);

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.div
      whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(16,185,129,0.15)' }}
      transition={{ duration: 0.25 }}
      onClick={() => navigate(`/store/product/${product.id}`)}
      style={{
        background: 'var(--surface)',
        borderRadius: '20px',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: '200px' }}>
        <img
          src={product.image}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.08)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
        />
        {/* Category Badge */}
        <span style={{
          position: 'absolute', top: '12px', left: '12px',
          background: 'rgba(16,185,129,0.9)', color: 'white',
          padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700'
        }}>
          {product.category}
        </span>
        {/* Stock badge */}
        {product.stock < 30 && (
          <span style={{
            position: 'absolute', top: '12px', right: '12px',
            background: 'rgba(239,68,68,0.9)', color: 'white',
            padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700'
          }}>
            Low Stock
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
          {product.name}
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', marginBottom: '1rem', lineHeight: '1.5', flex: 1 }}>
          {product.description.slice(0, 80)}...
        </p>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '2px' }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={14} fill={s <= Math.round(product.rating) ? '#f59e0b' : 'transparent'} color={s <= Math.round(product.rating) ? '#f59e0b' : 'var(--border)'} />
            ))}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{product.rating} ({product.reviews})</span>
        </div>

        {/* Price & Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--primary)' }}>
            ${product.price.toFixed(2)}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={e => { e.stopPropagation(); navigate(`/store/product/${product.id}`); }}
              style={{
                padding: '0.5rem', borderRadius: '10px',
                background: 'var(--surface-hover)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', cursor: 'pointer'
              }}
            >
              <Eye size={18} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleAdd}
              style={{
                padding: '0.5rem 1rem', borderRadius: '10px',
                background: added ? '#059669' : 'var(--primary)',
                border: 'none', color: 'white', cursor: 'pointer',
                fontWeight: '700', fontSize: '0.85rem',
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                transition: 'background 0.3s'
              }}
            >
              <ShoppingCart size={16} />
              {added ? 'Added!' : inCart ? `In Cart (${inCart.qty})` : 'Add'}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
