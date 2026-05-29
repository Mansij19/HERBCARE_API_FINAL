import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, ArrowLeft, CheckCircle, Package, Leaf } from 'lucide-react';
import { products } from '../../data/products';
import { useCart } from '../../context/CartContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const [added, setAdded] = useState(false);

  const product = products.find(p => p.id === id);

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
        <Package size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <h2>Product not found</h2>
        <button onClick={() => navigate('/store')} style={{ marginTop: '1rem', padding: '0.75rem 1.5rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}>
          Back to Store
        </button>
      </div>
    );
  }

  const inCart = cartItems.find(i => i.id === product.id);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <div className="animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate('/store')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: '2rem', fontWeight: '600', fontSize: '1rem' }}
      >
        <ArrowLeft size={20} /> Back to Store
      </button>

      {/* Main Product Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>

        {/* Image */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--border)', maxHeight: '500px' }}>
          <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span style={{ display: 'inline-block', background: 'rgba(16,185,129,0.1)', color: 'var(--primary)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '20px', padding: '0.3rem 1rem', fontSize: '0.85rem', fontWeight: '700', marginBottom: '1rem', width: 'fit-content' }}>
            {product.category}
          </span>

          <h1 style={{ fontSize: '2.2rem', fontWeight: '900', marginBottom: '1rem', lineHeight: '1.2' }}>{product.name}</h1>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '3px' }}>
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={18} fill={s <= Math.round(product.rating) ? '#f59e0b' : 'transparent'} color={s <= Math.round(product.rating) ? '#f59e0b' : 'var(--border)'} />
              ))}
            </div>
            <span style={{ fontWeight: '700', color: '#f59e0b' }}>{product.rating}</span>
            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>({product.reviews} reviews)</span>
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '1.5rem', fontSize: '1.05rem' }}>
            {product.description}
          </p>

          {/* Benefits */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Leaf size={18} color="var(--primary)" /> Key Benefits
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {product.benefits.map((b, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--primary)', borderRadius: '20px', padding: '0.4rem 0.9rem', fontSize: '0.85rem', fontWeight: '600' }}>
                  <CheckCircle size={14} /> {b}
                </span>
              ))}
            </div>
          </div>

          {/* Stock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: product.stock > 30 ? '#10b981' : '#f59e0b', fontWeight: '600' }}>
            <Package size={16} />
            {product.stock > 30 ? `In Stock (${product.stock} available)` : `Low Stock — Only ${product.stock} left!`}
          </div>

          {/* Price & Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--primary)' }}>
              ${product.price.toFixed(2)}
            </span>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleAdd}
                style={{
                  padding: '0.9rem 1.75rem', borderRadius: '12px',
                  background: added ? '#059669' : 'var(--primary)',
                  border: 'none', color: 'white', fontWeight: '800',
                  cursor: 'pointer', fontSize: '1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  transition: 'background 0.3s'
                }}
              >
                <ShoppingCart size={20} />
                {added ? 'Added to Cart!' : inCart ? `In Cart (${inCart.qty})` : 'Add to Cart'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => { addToCart(product); navigate('/store/cart'); }}
                style={{ padding: '0.9rem 1.75rem', borderRadius: '12px', background: 'transparent', border: '2px solid var(--primary)', color: 'var(--primary)', fontWeight: '800', cursor: 'pointer', fontSize: '1rem' }}
              >
                Buy Now
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1.5rem' }}>More in {product.category}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {related.map(p => (
              <div key={p.id} onClick={() => navigate(`/store/product/${p.id}`)} style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', cursor: 'pointer' }}>
                <img src={p.image} alt={p.name} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                <div style={{ padding: '1rem' }}>
                  <h4 style={{ fontWeight: '700', marginBottom: '0.5rem' }}>{p.name}</h4>
                  <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '1.2rem' }}>${p.price.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
