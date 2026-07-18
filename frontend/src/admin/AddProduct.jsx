import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', category: '', stock: ''
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'admin') {
    navigate('/');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return alert('Please select a product image');
    
    setLoading(true);
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('stock', formData.stock);
    data.append('image', image);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}` },
        body: data
      });
      const responseData = await res.json();
      
      if (res.ok) {
        alert('Product published successfully!');
        navigate('/admin/products');
      } else {
        alert(responseData.message || 'Error publishing product');
      }
    } catch (error) {
      console.error(error);
      alert('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Publish New Product</h2>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '650px' }}>
        <div className="admin-form-group">
          <label>Product Name</label>
          <input 
            type="text" 
            placeholder="e.g. Wireless Noise-Cancelling Headphones" 
            required 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})} 
            className="admin-input" 
          />
        </div>

        <div className="admin-form-group">
          <label>Description</label>
          <textarea 
            placeholder="Write a compelling product description detailing features, specifications, etc..." 
            required 
            rows="5"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})} 
            className="admin-input" 
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="admin-form-group">
            <label>Price (INR)</label>
            <input 
              type="number" 
              placeholder="0.00" 
              required 
              min="0.01"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})} 
              className="admin-input" 
            />
          </div>

          <div className="admin-form-group">
            <label>Stock Quantity</label>
            <input 
              type="number" 
              placeholder="e.g. 50" 
              required 
              min="0"
              value={formData.stock}
              onChange={(e) => setFormData({...formData, stock: e.target.value})} 
              className="admin-input" 
            />
          </div>
        </div>

        <div className="admin-form-group">
          <label>Category</label>
          <input 
            type="text" 
            placeholder="e.g. Electronics, Clothing, Furniture" 
            required 
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})} 
            className="admin-input" 
          />
        </div>
        
        <div className="admin-form-group">
          <label>Product Image</label>
          <div style={{ 
            padding: '20px', 
            border: '2px dashed rgba(249, 115, 22, 0.3)', 
            borderRadius: '10px', 
            background: 'rgba(249, 115, 22, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '2rem' }}>🖼️</span>
            <span style={{ fontSize: '0.9rem', color: '#a1a1aa' }}>Select a picture for Cloudinary upload</span>
            <input 
              type="file" 
              accept="image/*" 
              required 
              onChange={(e) => setImage(e.target.files[0])} 
              style={{ color: '#fff', fontSize: '0.85rem', cursor: 'pointer', marginTop: '10px' }}
            />
            {image && (
              <p style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold', margin: '5px 0 0 0' }}>
                ✓ Selected: {image.name}
              </p>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn" style={{ marginTop: '10px', alignSelf: 'flex-start' }}>
          {loading ? 'Publishing product to store...' : 'Publish Product'}
        </button>
      </form>
    </AdminLayout>
  );
};

export default AddProduct;