import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/analytics', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const data = await res.json();

        if (res.ok) {
          setStats(data);
        } else {
          setError(data.message || 'Failed to fetch dashboard metrics');
        }
      } catch (err) {
        console.error(err);
        setError('Error connecting to the server.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, navigate]);

  if (!user || user.role !== 'admin') return null;

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Dashboard Overview</h2>
        <span style={{ fontSize: '0.9rem', color: '#a1a1aa' }}>
          Current Time: {new Date().toLocaleDateString()}
        </span>
      </div>

      {error && (
        <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.15)', marginBottom: '25px' }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
          Loading system metrics...
        </div>
      ) : (
        <>
          {/* KPI Analytics Cards */}
          <div className="admin-stats-grid">
            <div className="admin-stat-card card-revenue">
              <p className="stat-label">Total Revenue</p>
              <h3 className="stat-value">₹{Number(stats.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
              <p className="stat-trend trend-up">📈 Gross sales revenue</p>
            </div>

            <div className="admin-stat-card card-orders">
              <p className="stat-label">Store Orders</p>
              <h3 className="stat-value">{stats.totalOrders}</h3>
              <p className="stat-trend trend-up">🛒 Placed transactions</p>
            </div>

            <div className="admin-stat-card card-products">
              <p className="stat-label">Total Products</p>
              <h3 className="stat-value">{stats.totalProducts}</h3>
              <p className="stat-trend trend-up">📦 Catalog listing count</p>
            </div>

            <div className="admin-stat-card card-users">
              <p className="stat-label">Active Customers</p>
              <h3 className="stat-value">{stats.totalUsers}</h3>
              <p className="stat-trend trend-up">👥 Registered shoppers</p>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div style={{ marginTop: '40px' }}>
            <h2 className="admin-page-title" style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Store Operations</h2>
            <div className="admin-action-grid">
              <div className="admin-action-card">
                <h3>Publish Products</h3>
                <p>Catalog manager tool to upload new e-commerce items, set inventory stock levels, categories, pricing, and upload high-res images to Cloudinary.</p>
                <Link to="/admin/add-product" className="btn" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Add Product</Link>
              </div>

              <div className="admin-action-card">
                <h3>Manage Order Pipeline</h3>
                <p>Track store sales and dispatch operations. Instantly update customer shipment statuses (Pending, Shipped, Delivered) to send real-time alerts.</p>
                <Link to="/admin/orders" className="btn" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>View Orders</Link>
              </div>

              <div className="admin-action-card">
                <h3>Customer Directory</h3>
                <p>Browse user list, verify email status, review authorization roles (admin vs. customer), track registration dates, and maintain client security.</p>
                <Link to="/admin/users" className="btn" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Manage Users</Link>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;