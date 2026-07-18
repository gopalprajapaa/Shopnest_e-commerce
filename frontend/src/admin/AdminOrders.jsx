import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const AdminOrders = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchOrders = async () => {
    if (!user?.token) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to fetch orders');
      }

      setOrders(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError(err.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.token]);

  const updateStatus = async (id, status) => {
    if (!user?.token) return;

    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ status })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update order status');
      }

      setOrders(prev => prev.map(order => order._id === id ? { ...order, status: data.status || status } : order));
      setSuccessMsg(`Order #${id.substring(0, 8)} status updated to ${status}!`);
      setTimeout(() => setSuccessMsg(''), 3000);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Manage Orders</h2>
        <span style={{ fontSize: '0.9rem', color: '#a1a1aa' }}>
          Total Orders: {orders.length}
        </span>
      </div>

      {successMsg && (
        <div style={{ color: '#10b981', background: 'rgba(16,185,129,0.08)', padding: '12px 18px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.15)', marginBottom: '20px', fontWeight: 'bold' }}>
          ✓ {successMsg}
        </div>
      )}

      {error && (
        <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)', padding: '12px 18px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.15)', marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
          Loading order registry...
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa', border: '1px dashed #27272a', borderRadius: '12px' }}>
          No orders have been placed yet.
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer info</th>
                <th>Order Details</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id} style={{ verticalAlign: 'top' }}>
                  <td>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>#{order._id.substring(0, 8)}</div>
                    <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '4px' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600', color: '#fff' }}>{order.userId?.name || 'Deleted User'}</div>
                    <div style={{ fontSize: '0.8rem', color: '#a1a1aa', marginTop: '2px' }}>{order.userId?.email || 'N/A'}</div>
                  </td>
                  <td>
                    {/* Items list */}
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#a1a1aa', fontWeight: 'bold', display: 'block', marginBottom: '2px' }}>ITEMS</span>
                      {order.items?.map((item, idx) => (
                        <div key={idx} style={{ fontSize: '0.85rem', color: '#e4e4e7' }}>
                          • {item.productId?.name || 'Deleted Product'} <span style={{ color: '#a1a1aa' }}>({item.qty} x ₹{item.price})</span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#a1a1aa', fontWeight: 'bold', display: 'block', marginBottom: '2px' }}>DELIVERY ADDRESS</span>
                      <div style={{ fontSize: '0.8rem', color: '#a1a1aa', lineHeight: '1.4' }}>
                        {order.address?.fullName}<br />
                        {order.address?.street}, {order.address?.city}<br />
                        {order.address?.postalCode}, {order.address?.country}
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong style={{ color: '#10b981', fontSize: '1rem' }}>
                      ₹{Number(order.totalAmount || 0).toFixed(2)}
                    </strong>
                  </td>
                  <td>
                    <select 
                      value={order.status || 'Pending'} 
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className="admin-status-select"
                      style={{
                        background: order.status === 'Delivered' 
                          ? 'rgba(16, 185, 129, 0.15)' 
                          : order.status === 'Shipped' 
                            ? 'rgba(59, 130, 246, 0.15)' 
                            : 'rgba(245, 158, 11, 0.15)',
                        color: order.status === 'Delivered' 
                          ? '#10b981' 
                          : order.status === 'Shipped' 
                            ? '#3b82f6' 
                            : '#fb923c',
                        border: `1px solid ${
                          order.status === 'Delivered' 
                            ? 'rgba(16, 185, 129, 0.3)' 
                            : order.status === 'Shipped' 
                              ? 'rgba(59, 130, 246, 0.3)' 
                              : 'rgba(245, 158, 11, 0.3)'
                        }`,
                        padding: '8px 12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        borderRadius: '20px'
                      }}
                    >
                      <option value="Pending" style={{ background: '#18181b', color: '#fff' }}>Pending</option>
                      <option value="Shipped" style={{ background: '#18181b', color: '#fff' }}>Shipped</option>
                      <option value="Delivered" style={{ background: '#18181b', color: '#fff' }}>Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;