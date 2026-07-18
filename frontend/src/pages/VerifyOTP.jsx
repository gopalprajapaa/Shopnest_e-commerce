import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../styles/auth.css';

const VerifyOTP = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(30);
  const [message, setMessage] = useState({ text: '', isError: false });
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!email) {
      navigate('/register');
      return;
    }

    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown, email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setMessage({ text: 'Please enter a valid 6-digit OTP code.', isError: true });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: 'Account verified successfully! Logging you in...', isError: false });
        setTimeout(() => {
          login(data);
          navigate(data.role === 'admin' ? '/admin' : '/');
        }, 1500);
      } else {
        setMessage({ text: data.message || 'Verification failed. Please try again.', isError: true });
      }
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Something went wrong. Please try again.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;

    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: 'A new verification OTP has been sent to your email.', isError: false });
        setResendCooldown(30);
      } else {
        setMessage({ text: data.message || 'Failed to resend OTP.', isError: true });
      }
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Error resending OTP. Please try again.', isError: true });
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Verify Email</h2>
        <p style={{ fontSize: '0.9rem', color: '#a1a1aa', textAlign: 'center', marginTop: '-10px' }}>
          We sent a 6-digit verification code to <strong style={{ color: '#fff' }}>{email}</strong>
        </p>

        {email.toLowerCase().endsWith('@gmail.com') && (
          <div style={{ textAlign: 'center', margin: '5px 0 15px 0' }}>
            <a 
              href="https://mail.google.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{
                display: 'inline-block',
                textDecoration: 'none',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#ef4444',
                padding: '10px 20px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                width: '100%',
                boxSizing: 'border-box',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(239, 68, 68, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(239, 68, 68, 0.1)';
              }}
            >
              ✉️ Open Gmail Inbox
            </a>
          </div>
        )}

        {message.text && (
          <div style={{
            color: message.isError ? '#ef4444' : '#10b981',
            background: message.isError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            padding: '10px',
            borderRadius: '6px',
            fontSize: '0.85rem',
            textAlign: 'center',
            border: `1px solid ${message.isError ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`
          }}>
            {message.text}
          </div>
        )}

        <input 
          type="text" 
          placeholder="Enter 6-Digit OTP" 
          value={otp} 
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
          style={{ letterSpacing: otp ? '8px' : 'normal', textAlign: otp ? 'center' : 'left', fontSize: '1.2rem', fontWeight: 'bold' }}
          required 
          disabled={loading}
        />

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Account'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          {resendCooldown > 0 ? (
            <span style={{ color: '#71717a', fontSize: '0.9rem' }}>
              Resend OTP in <strong>{resendCooldown}s</strong>
            </span>
          ) : (
            <button 
              type="button" 
              onClick={handleResend}
              style={{ background: 'none', border: 'none', color: '#f97316', fontWeight: 'bold', cursor: 'pointer', outline: 'none' }}
            >
              Resend OTP Code
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default VerifyOTP;
