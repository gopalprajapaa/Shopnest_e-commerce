import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const AdminProducts = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/products');
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you absolutely sure you want to delete this product?')) {
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (res.ok) {
          setProducts(products.filter(p => p._id !== id));
        } else {
          alert('Failed to delete product');
        }
      } catch (error) {
        console.error(error);
        alert('An error occurred.');
      }
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Manage Products</h2>
        <Link to="/admin/add-product" className="btn">+ Publish Product</Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
          Loading products inventory...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa', border: '1px dashed #27272a', borderRadius: '12px' }}>
          No products found in the catalog.
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Info</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product._id}>
                  <td>
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover', border: '1px solid rgba(255,255,255,0.05)' }} 
                      />
                    ) : (
                      <div style={{ width: '45px', height: '45px', borderRadius: '8px', background: '#27272a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                        No Image
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>{product.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '4px' }}>ID: {product._id}</div>
                  </td>
                  <td>{product.category}</td>
                  <td>
                    <strong style={{ color: '#10b981' }}>
                      ₹{Number(product.price).toFixed(2)}
                    </strong>
                  </td>
                  <td>
                    <span style={{ 
                      color: product.stock <= 5 ? '#ef4444' : '#fff',
                      fontWeight: product.stock <= 5 ? 'bold' : 'normal' 
                    }}>
                      {product.stock} {product.stock <= 5 && '(Low Stock)'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <Link 
                        to={`/admin/edit-product/${product._id}`} 
                        className="btn"
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '0.8rem', 
                          background: '#3b82f6', 
                          boxShadow: 'none', 
                          fontWeight: 'bold' 
                        }}
                      >
                        Edit
                      </Link>
                      <button 
                        onClick={() => handleDelete(product._id)} 
                        className="btn"
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '0.8rem', 
                          background: '#ef4444', 
                          boxShadow: 'none', 
                          fontWeight: 'bold' 
                        }}
                      >
                        Delete
                      </button>
                    </div>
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

export default AdminProducts;