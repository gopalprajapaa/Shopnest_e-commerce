import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const AdminUsers = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user?.token) {
        setUsers([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await fetch('/api/auth/users', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch users');
        }

        setUsers(Array.isArray(data) ? data : []);
        setError('');
      } catch (err) {
        setError(err.message);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [user?.token]);

  const adminCount = users.filter(u => u.role === 'admin').length;
  const customerCount = users.filter(u => u.role === 'user').length;

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">User Directory</h2>
        <div style={{ display: 'flex', gap: '15px' }}>
          <span style={{ 
            background: 'rgba(234, 88, 12, 0.12)', 
            color: '#f97316', 
            padding: '5px 12px', 
            borderRadius: '20px', 
            fontSize: '0.8rem', 
            fontWeight: 'bold',
            border: '1px solid rgba(234, 88, 12, 0.2)'
          }}>
            Admins: {adminCount}
          </span>
          <span style={{ 
            background: 'rgba(16, 185, 129, 0.12)', 
            color: '#10b981', 
            padding: '5px 12px', 
            borderRadius: '20px', 
            fontSize: '0.8rem', 
            fontWeight: 'bold',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            Customers: {customerCount}
          </span>
        </div>
      </div>

      {error && (
        <div style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.08)', padding: '12px 18px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.15)', marginBottom: '20px' }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
          Loading user registry...
        </div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa', border: '1px dashed #27272a', borderRadius: '12px' }}>
          No registered users found.
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Email Address</th>
                <th>Authorization Role</th>
                <th>Account Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>{u.name}</div>
                    <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>ID: {u._id}</span>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span style={{ 
                      background: u.role === 'admin' ? 'rgba(234,88,12,0.15)' : 'rgba(16,185,129,0.15)', 
                      color: u.role === 'admin' ? '#f97316' : '#10b981', 
                      padding: '5px 10px', 
                      borderRadius: '6px', 
                      fontSize: '0.8rem', 
                      fontWeight: 'bold',
                      border: u.role === 'admin' ? '1px solid rgba(234,88,12,0.25)' : '1px solid rgba(16,185,129,0.25)'
                    }}>
                      {(u.role || 'user').toUpperCase()}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()} at {new Date(u.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;