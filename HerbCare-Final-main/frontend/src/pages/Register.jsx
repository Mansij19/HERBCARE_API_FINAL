import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, ShieldCheck, ArrowLeft } from 'lucide-react';

const Register = () => {
  // Registration form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OTP states
  const [showOtp, setShowOtp] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [infoMessage, setInfoMessage] = useState('');

  const { register, verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect from login if account is unverified
  useEffect(() => {
    if (location.state?.email && location.state?.unverified) {
      setShowOtp(true);
      setRegisteredEmail(location.state.email);
      setInfoMessage('Please verify your email address to activate your account.');
    }
  }, [location.state]);

  // Resend cooldown timer
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsLoading(true);

    const result = await register(fullName, email, password);
    
    if (result.success) {
      if (result.otpSent) {
        setRegisteredEmail(result.email || email);
        setShowOtp(true);
        setInfoMessage('Verification code has been sent to your email.');
        setResendCooldown(30);
      } else {
        navigate('/');
      }
    } else {
      setError(result.error || 'Failed to register');
    }
    setIsLoading(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    
    if (otp.length !== 6) {
      setOtpError('Please enter a 6-digit verification code');
      return;
    }

    setIsVerifying(true);
    const result = await verifyOtp(registeredEmail, otp);
    
    if (result.success) {
      navigate('/');
    } else {
      setOtpError(result.error || 'Invalid or expired verification code');
    }
    setIsVerifying(false);
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    
    setOtpError('');
    setInfoMessage('Sending new code...');
    
    const result = await resendOtp(registeredEmail);
    if (result.success) {
      setInfoMessage('A new verification code has been sent to your email.');
      setResendCooldown(30);
    } else {
      setOtpError(result.error || 'Failed to resend verification code');
    }
  };

  // Render OTP Verification view
  if (showOtp) {
    return (
      <div className="auth-container">
        <div className="auth-card glass-card animate-fade-in">
          <button 
            type="button" 
            className="flex items-center gap-1 text-slate-400 hover:text-emerald-500 transition-colors mb-4 border-none bg-transparent cursor-pointer"
            onClick={() => {
              setShowOtp(false);
              setError('');
              setOtpError('');
              setOtp('');
              setInfoMessage('');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0 }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          <div className="flex items-center justify-center gap-2 mb-4" style={{ display: 'flex', alignItems: 'center', justifyContents: 'center', gap: '0.5rem', marginBottom: '1rem', width: '100%', justifyContent: 'center' }}>
            <ShieldCheck className="text-emerald-500 animate-pulse" size={40} color="var(--primary)" />
          </div>

          <h2 className="auth-title">Verify Your Email</h2>
          <p className="auth-subtitle" style={{ fontSize: '0.875rem', lineHeight: '1.25rem' }}>
            We've sent a 6-digit verification code to <strong className="text-white" style={{ color: '#fff' }}>{registeredEmail}</strong>.
            Please check your inbox and enter it below to activate your account.
          </p>

          {infoMessage && !otpError && (
            <div className="auth-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem', textAlign: 'center' }}>
              {infoMessage}
            </div>
          )}

          {otpError && (
            <div className="auth-error" style={{ marginBottom: '1rem' }}>
              {otpError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <div className="input-group" style={{ textAlign: 'center' }}>
              <label htmlFor="otp" style={{ display: 'block', textAlign: 'center', marginBottom: '0.5rem' }}>Verification Code</label>
              <input
                id="otp"
                type="text"
                maxLength={6}
                pattern="\d{6}"
                className="auth-input font-mono"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                required
                style={{ 
                  textAlign: 'center', 
                  fontSize: '2rem', 
                  letterSpacing: '0.5rem', 
                  fontFamily: 'monospace', 
                  padding: '0.75rem 0'
                }}
              />
            </div>

            <button 
              type="submit" 
              className="auth-button"
              disabled={isVerifying}
              style={{ marginTop: '1.5rem' }}
            >
              {isVerifying ? 'Verifying...' : 'Verify & Activate'}
            </button>
          </form>

          <div className="auth-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
            {resendCooldown > 0 ? (
              <span style={{ color: 'var(--text-secondary)' }}>Resend code in {resendCooldown}s</span>
            ) : (
              <button 
                type="button" 
                className="text-emerald-400 hover:text-emerald-300 font-medium border-none bg-transparent cursor-pointer"
                onClick={handleResendOtp}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                Didn't receive the code? Resend
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Standard Registration Form view
  return (
    <div className="auth-container">
      <div className="auth-card glass-card animate-fade-in">
        <div className="flex items-center justify-center gap-2 mb-6" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Leaf className="text-emerald-500" size={32} color="var(--primary)" />
          <h1 className="text-2xl font-bold" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>HerbCare</h1>
        </div>
        
        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Sign up to get started with HerbCare</p>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              className="auth-input"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="auth-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="auth-input"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              className="auth-input"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          
          <button 
            type="submit" 
            className="auth-button"
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <div className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
