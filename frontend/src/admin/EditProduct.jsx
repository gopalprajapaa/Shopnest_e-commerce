import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';

const EditProduct = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ name: '', description: '', price: '', category: '', stock: '' });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (res.ok) {
          setFormData({ 
            name: data.name || '', 
            description: data.description || '', 
            price: data.price || '', 
            category: data.category || '', 
            stock: data.stock || '' 
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchProduct();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('stock', formData.stock);
    if (image) data.append('image', image);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${user.token}` },
        body: data
      });
      
      if (res.ok) {
        alert('Product updated successfully!');
        navigate('/admin/products');
      } else {
        const responseData = await res.json();
        alert(responseData.message || 'Error updating product');
      }
    } catch (err) {
      console.error(err);
      alert('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <h2 className="admin-page-title">Edit Product</h2>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '650px' }}>
        <div className="admin-form-group">
          <label>Product Name</label>
          <input 
            type="text" 
            placeholder="Product Name" 
            required 
            value={formData.name} 
            onChange={(e) => setFormData({...formData, name: e.target.value})} 
            className="admin-input" 
          />
        </div>

        <div className="admin-form-group">
          <label>Description</label>
          <textarea 
            placeholder="Description" 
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
              placeholder="Price" 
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
              placeholder="Stock" 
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
            placeholder="Category" 
            required 
            value={formData.category} 
            onChange={(e) => setFormData({...formData, category: e.target.value})} 
            className="admin-input" 
          />
        </div>

        <div className="admin-form-group">
          <label>Replace Image (Optional)</label>
          <div style={{ 
            padding: '20px', 
            border: '2px dashed rgba(255, 255, 255, 0.1)', 
            borderRadius: '10px', 
            background: 'rgba(255, 255, 255, 0.01)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '1.5rem' }}>🔄</span>
            <span style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>Select a new photo if you want to replace the current image</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e) => setImage(e.target.files[0])} 
              style={{ color: '#fff', fontSize: '0.85rem', cursor: 'pointer', marginTop: '10px' }} 
            />
            {image && (
              <p style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 'bold', margin: '5px 0 0 0' }}>
                ✓ New Image Selected: {image.name}
              </p>
            )}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn" style={{ marginTop: '10px', alignSelf: 'flex-start' }}>
          {loading ? 'Updating product details...' : 'Update Product'}
        </button>
      </form>
    </AdminLayout>
  );
};

export default EditProduct;