import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/profile.css';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [cpMessage, setCpMessage] = useState({ text: '', isError: false });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const fetchMyOrders = async () => {
      try {
        const res = await fetch('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setOrders(Array.isArray(data) ? data : []);
        } else {
          if (res.status === 401) {
             logout();
             navigate('/login');
          }
          setOrders([]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [user, navigate, logout]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setCpMessage({ text: 'New passwords do not match.', isError: true });
      return;
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setCpMessage({ text: 'Password updated successfully!', isError: false });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setCpMessage({ text: data.message || 'Failed to change password.', isError: true });
      }
    } catch (err) {
      console.error(err);
      setCpMessage({ text: 'An error occurred.', isError: true });
    }
  };

  if (!user) return null;

  const getStatusClass = (status) => {
    if (status === 'Delivered') return 'delivered';
    if (status === 'Shipped') return 'shipped';
    if (status === 'Pending') return 'pending';
    return 'cancelled';
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-info-block">
          <h2>My Profile</h2>
          <div className="profile-details">
            <p className="profile-detail-item"><strong>Name:</strong> {user.name}</p>
            <p className="profile-detail-item"><strong>Email:</strong> {user.email}</p>
          </div>
          <div className="profile-badges-row">
            <span className="profile-badge">Account: {user.role}</span>
            <button 
              onClick={handleLogout} 
              className="btn" 
              style={{ background: 'var(--error)', boxShadow: 'none', padding: '8px 18px', fontSize: '0.85rem' }}
            >
              Logout Account
            </button>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="profile-pw-card">
          <h4>🔒 Change Password</h4>
          {cpMessage.text && (
            <div className={`pw-message ${cpMessage.isError ? 'error' : 'success'}`}>
              {cpMessage.text}
            </div>
          )}
          <form onSubmit={handleChangePassword} className="pw-form">
            <input 
              type="password" 
              placeholder="Current Password" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="New Password" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Confirm New Password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              required 
            />
            <button type="submit" className="btn" style={{ padding: '12px 18px', fontSize: '0.9rem' }}>
              Update Password
            </button>
          </form>
        </div>
      </div>

      <h3 className="orders-section-title">📦 Order History</h3>
      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Fetching your orders...</p>
      ) : orders.length === 0 ? (
        <div className="empty-orders-card">
          <p>You haven't placed any orders yet.</p>
          <Link to="/shop" className="btn">Start Shopping</Link>
        </div>
      ) : (
        <div className="order-history-list">
          {orders.map(order => (
            <div key={order._id} className="order-history-card">
              <div className="order-card-details">
                <p>Order ID: <span>{order._id}</span></p>
                <p>Placed On: <span>{new Date(order.createdAt).toLocaleDateString()}</span></p>
                <p>Total Paid: <strong>₹{order.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></p>
              </div>
              <div>
                <span className={`order-status-badge ${getStatusClass(order.status)}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;