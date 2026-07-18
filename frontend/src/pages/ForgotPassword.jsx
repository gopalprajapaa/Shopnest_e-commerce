import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/auth.css';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1 = Request OTP, 2 = Reset Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });
  
  const navigate = useNavigate();

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: 'A 6-digit password reset OTP has been sent to your email.', isError: false });
        setStep(2);
      } else {
        setMessage({ text: data.message || 'Failed to send OTP. Please check the email.', isError: true });
      }
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Something went wrong. Please try again.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'Passwords do not match.', isError: true });
      return;
    }

    if (otp.length !== 6) {
      setMessage({ text: 'Please enter a valid 6-digit OTP code.', isError: true });
      return;
    }

    setLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: 'Password reset successful! Redirecting to login...', isError: false });
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setMessage({ text: data.message || 'Failed to reset password. Please check the OTP.', isError: true });
      }
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Something went wrong. Please try again.', isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {step === 1 ? (
        <form onSubmit={handleRequestOtp} className="auth-form">
          <h2>Forgot Password</h2>
          <p style={{ fontSize: '0.9rem', color: '#a1a1aa', textAlign: 'center', marginTop: '-10px' }}>
            Enter your email address and we'll send you an OTP to reset your password.
          </p>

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
            type="email" 
            placeholder="Email Address" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            disabled={loading}
          />

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Sending OTP...' : 'Send Reset OTP'}
          </button>

          <p style={{ margin: 0, fontSize: '0.95rem' }}>
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="auth-form">
          <h2>Reset Password</h2>
          <p style={{ fontSize: '0.9rem', color: '#a1a1aa', textAlign: 'center', marginTop: '-10px' }}>
            Enter the 6-digit OTP sent to <strong style={{ color: '#fff' }}>{email}</strong> and set your new password.
          </p>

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
            placeholder="6-Digit Reset OTP" 
            value={otp} 
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
            style={{ letterSpacing: otp ? '8px' : 'normal', textAlign: otp ? 'center' : 'left', fontSize: '1.2rem', fontWeight: 'bold' }}
            required 
            disabled={loading}
          />

          <input 
            type="password" 
            placeholder="New Password" 
            value={newPassword} 
            onChange={(e) => setNewPassword(e.target.value)} 
            required 
            disabled={loading}
          />

          <input 
            type="password" 
            placeholder="Confirm New Password" 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
            required 
            disabled={loading}
          />

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Resetting Password...' : 'Save New Password'}
          </button>

          <div style={{ textAlign: 'center' }}>
            <button 
              type="button" 
              onClick={() => setStep(1)}
              style={{ background: 'none', border: 'none', color: '#a1a1aa', textDecoration: 'underline', cursor: 'pointer', outline: 'none' }}
            >
              Go Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
