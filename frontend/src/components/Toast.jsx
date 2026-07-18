import React, { useState, useEffect } from 'react';

const Toast = () => {
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    let timer;
    const handleToast = (e) => {
      // Clear any existing timers
      clearTimeout(timer);
      
      setToast({ 
        show: true, 
        message: e.detail.message || 'Action completed successfully!',
        type: e.detail.type || 'success'
      });

      timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 3000);
    };

    window.addEventListener('show-toast', handleToast);
    return () => {
      window.removeEventListener('show-toast', handleToast);
      clearTimeout(timer);
    };
  }, []);

  const getIcon = () => {
    if (toast.type === 'error') return '✕';
    if (toast.type === 'info') return 'ℹ';
    return '✓';
  };

  const getIconColor = () => {
    if (toast.type === 'error') return 'rgba(239, 68, 68, 0.1)';
    if (toast.type === 'info') return 'rgba(59, 130, 246, 0.1)';
    return 'rgba(249, 115, 22, 0.1)';
  };

  const getTextColor = () => {
    if (toast.type === 'error') return '#ef4444';
    if (toast.type === 'info') return '#3b82f6';
    return '#f97316';
  };

  return (
    <div 
      className={`custom-toast ${toast.show ? 'show' : ''}`}
      style={{
        borderColor: toast.type === 'error' ? 'var(--error)' : toast.type === 'info' ? 'var(--info)' : 'var(--accent-primary)',
        boxShadow: toast.type === 'error' ? '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px var(--error-glow)' : toast.type === 'info' ? '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px var(--info-glow)' : '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px var(--accent-glow)'
      }}
    >
      <div 
        className="custom-toast-icon"
        style={{
          background: getIconColor(),
          color: getTextColor()
        }}
      >
        {getIcon()}
      </div>
      <div className="custom-toast-message">{toast.message}</div>
    </div>
  );
};

export default Toast;
