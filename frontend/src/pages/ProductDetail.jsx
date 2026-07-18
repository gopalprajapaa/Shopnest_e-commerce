import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import '../styles/product.css';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'dec' && qty > 1) {
      setQty(qty - 1);
    } else if (type === 'inc' && product && qty < product.stock) {
      setQty(qty + 1);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        qty: qty
      }));
      window.dispatchEvent(new CustomEvent('show-toast', {
        detail: { 
          message: `Successfully added ${qty} item(s) of "${product.name}" to cart!`,
          type: 'success'
        }
      }));
    }
  };

  if (loading) return <div style={{ textAlign: 'center', margin: '100px', color: '#f97316', fontSize: '1.2rem', fontWeight: 'bold' }}>Loading Product...</div>;
  if (!product) return <div style={{ textAlign: 'center', margin: '100px', color: '#ef4444', fontSize: '1.2rem', fontWeight: 'bold' }}>Product Not Found</div>;

  return (
    <div className="product-detail-wrapper" style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      
      {/* Breadcrumb Navigation */}
      <div style={{ color: '#a1a1aa', marginBottom: '30px', fontSize: '0.95rem', fontWeight: '500' }}>
        <Link to="/" style={{ color: 'var(--accent-primary)', transition: 'var(--transition-smooth)' }}>Home</Link> / <Link to="/shop" style={{ color: 'var(--accent-primary)', transition: 'var(--transition-smooth)' }}>Shop</Link> / <span style={{ color: 'var(--text-muted)' }}>{product.category}</span> / <span style={{ color: '#fff' }}>{product.name}</span>
      </div>

      <div className="product-detail">
        {/* Left Side: Image */}
        <div className="detail-image-container">
          <img src={product.imageUrl} alt={product.name} className="detail-image" />
        </div>

        {/* Right Side: Information Block */}
        <div className="detail-info">
          <span style={{ 
            background: 'var(--bg-primary)', 
            border: '1px solid var(--glass-border)', 
            color: 'var(--accent-primary)', 
            padding: '6px 14px', 
            borderRadius: '20px', 
            fontSize: '0.8rem', 
            fontWeight: '700',
            width: 'fit-content',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {product.category}
          </span>
          
          <h2 style={{ fontSize: '2.8rem', marginBottom: '10px' }}>{product.name}</h2>

          <p className="detail-price" style={{ fontSize: '2.5rem', margin: '10px 0 15px' }}>₹{product.price.toLocaleString('en-IN')}</p>

          {/* Description */}
          <div style={{ marginBottom: '25px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '25px' }}>
            <h4 style={{ color: '#fff', marginBottom: '10px', fontSize: '1.1rem' }}>Product Description</h4>
            <p style={{ color: '#a1a1aa', lineHeight: '1.8' }}>{product.description}</p>
          </div>

          {/* Quantity Controls & Add to Cart */}
          {product.stock > 0 && (
            <div className="qty-wrapper">
              <span className="qty-label">Quantity:</span>
              <div className="qty-selector">
                <button onClick={() => handleQtyChange('dec')}>-</button>
                <span>{qty}</span>
                <button onClick={() => handleQtyChange('inc')}>+</button>
              </div>
            </div>
          )}
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px' }}>
            {product.stock > 0 ? (
              <button onClick={handleAddToCart} className="btn" style={{ flexGrow: '1', padding: '18px', fontSize: '1.15rem' }}>
                Add to Shopping Cart
              </button>
            ) : (
              <button className="btn" style={{ flexGrow: '1', padding: '18px', fontSize: '1.15rem', background: '#3f3f46', cursor: 'not-allowed', boxShadow: 'none' }} disabled>
                Out of Stock
              </button>
            )}
          </div>
          
          <p style={{ 
            marginTop: '20px', 
            color: product.stock > 10 ? '#10b981' : product.stock > 0 ? '#f59e0b' : '#ef4444', 
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.95rem'
          }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: product.stock > 10 ? '#10b981' : product.stock > 0 ? '#f59e0b' : '#ef4444',
              display: 'inline-block'
            }}></span>
            {product.stock > 10 
              ? `In Stock (${product.stock} units available)` 
              : product.stock > 0 
                ? `Only ${product.stock} left in stock - order soon!` 
                : `Temporarily Out of Stock`}
          </p>

        </div>
      </div>
    </div>
  );
};

export default ProductDetail;