import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Phone, User, CheckCircle, Package, CreditCard } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const inputStyle = {
  width: '100%',
  padding: '0.85rem 1rem',
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '10px',
  color: 'var(--text-primary)',
  fontSize: '1rem',
  outline: 'none',
  boxSizing: 'border-box'
};

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [placed, setPlaced] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', pincode: '', note: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Valid email is required';
    if (!form.phone.trim() || form.phone.length < 10) e.phone = 'Valid phone is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.pincode.trim()) e.pincode = 'Pincode is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: undefined }));
  };

  const handlePlaceOrder = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setPlaced(true);
    clearCart();
  };

  if (placed) {
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', padding: '5rem 2rem', maxWidth: '500px', margin: '0 auto' }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
          <CheckCircle size={96} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
        </motion.div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '900', marginBottom: '0.75rem' }}>Order Placed! 🎉</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.7', marginBottom: '2.5rem' }}>
          Thank you, <strong>{form.name}</strong>! Your herbal goodies are on their way to <strong>{form.city}</strong>. You'll receive a confirmation at <strong>{form.email}</strong>.
        </p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/store')}
          style={{ padding: '1rem 2.5rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontSize: '1.05rem' }}
        >
          Continue Shopping
        </motion.button>
      </div>
    );
  }

  if (cartItems.length === 0) {
    navigate('/store');
    return null;
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/store/cart')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '600' }}>
          <ArrowLeft size={20} /> Back to Cart
        </button>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CreditCard size={28} color="var(--primary)" /> Checkout
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', alignItems: 'start' }}>

        {/* Delivery Form */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={20} color="var(--primary)" /> Delivery Details
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[
              { label: 'Full Name', name: 'name', icon: <User size={16} />, placeholder: 'John Doe' },
              { label: 'Email', name: 'email', icon: null, placeholder: 'you@email.com', type: 'email' },
              { label: 'Phone Number', name: 'phone', icon: <Phone size={16} />, placeholder: '10-digit number', type: 'tel' },
              { label: 'City', name: 'city', icon: <MapPin size={16} />, placeholder: 'Your city' },
            ].map(field => (
              <div key={field.name}>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>{field.label}</label>
                <input
                  type={field.type || 'text'}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  style={{ ...inputStyle, borderColor: errors[field.name] ? '#ef4444' : 'var(--border)' }}
                />
                {errors[field.name] && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.3rem' }}>{errors[field.name]}</p>}
              </div>
            ))}

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Full Address</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="House no, Street, Area..." style={{ ...inputStyle, borderColor: errors.address ? '#ef4444' : 'var(--border)' }} />
              {errors.address && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.3rem' }}>{errors.address}</p>}
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Pincode</label>
              <input type="text" name="pincode" value={form.pincode} onChange={handleChange} placeholder="e.g. 452001" style={{ ...inputStyle, borderColor: errors.pincode ? '#ef4444' : 'var(--border)' }} />
              {errors.pincode && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.3rem' }}>{errors.pincode}</p>}
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Order Note (optional)</label>
              <textarea name="note" value={form.note} onChange={handleChange} placeholder="Any special instructions..." rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>

          {/* Payment Note */}
          <div style={{ marginTop: '1.5rem', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '12px', padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <CreditCard size={20} color="#3b82f6" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <p style={{ fontWeight: '700', color: '#3b82f6', marginBottom: '0.25rem' }}>Cash on Delivery</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Pay when your order arrives. No online payment required.</p>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '1.75rem', position: 'sticky', top: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={20} color="var(--primary)" /> Order Summary
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem', maxHeight: '280px', overflowY: 'auto' }}>
            {cartItems.map(item => (
              <div key={item.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <img src={item.image} alt={item.name} style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{item.name}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Qty: {item.qty}</p>
                </div>
                <span style={{ fontWeight: '800', color: 'var(--primary)' }}>${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              <span>Subtotal</span><span>${cartTotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#10b981', fontWeight: '700', marginBottom: '0.75rem' }}>
              <span>Shipping</span><span>Free 🚚</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '1.4rem' }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${cartTotal.toFixed(2)}</span>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handlePlaceOrder}
            style={{ width: '100%', padding: '1.1rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '900', cursor: 'pointer', fontSize: '1.05rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            <CheckCircle size={22} /> Place Order
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
