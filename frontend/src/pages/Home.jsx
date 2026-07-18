import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        setProducts(data.slice(0, 4)); // Featured products
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = [
    {
      name: 'Electronics',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="8" y1="21" x2="16" y2="21"></line>
          <line x1="12" y1="17" x2="12" y2="21"></line>
        </svg>
      )
    },
    {
      name: 'Furniture',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <path d="M4 18v3M20 18v3M4 10h16M4 14h16M4 6h16M8 3v3M16 3v3"></path>
        </svg>
      )
    },
    {
      name: 'Clothing',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <path d="M20.38 3.46L16 2.14a1 1 0 0 0-1-.07L12 3.86 9 2.07a1 1 0 0 0-1 .07L3.62 3.46a1 1 0 0 0-.62.92v14.18a1 1 0 0 0 .62.92L8 20.93a1 1 0 0 0 1-.07l3-1.79 3 1.79a1 1 0 0 0 1 .07l4.38-1.38a1 1 0 0 0 .62-.92V4.38a1 1 0 0 0-.62-.92z"></path>
          <line x1="12" y1="4" x2="12" y2="19"></line>
        </svg>
      )
    }
  ];

  const features = [
    {
      title: 'Free Shipping',
      description: 'On all orders over ₹499. No codes needed.',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <rect x="1" y="3" width="15" height="13"></rect>
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
          <circle cx="5.5" cy="18.5" r="2.5"></circle>
          <circle cx="18.5" cy="18.5" r="2.5"></circle>
        </svg>
      )
    },
    {
      title: 'Secure Payments',
      description: 'Fully encrypted and powered by Razorpay.',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      )
    },
    {
      title: '24/7 Premium Support',
      description: 'Dedicated assistance anytime you need it.',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      )
    },
    {
      title: 'Easy Returns',
      description: '30-day money-back guarantee policy.',
      icon: (
        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em">
          <polyline points="23 4 23 10 17 10"></polyline>
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
        </svg>
      )
    }
  ];

  return (
    <div className="home-container">
      {/* Hero Banner */}
      <div className="hero-banner">
        <h1>Elevate Your Style.<br />Redefine Your Nest.</h1>
        <p>Explore the finest curated collections of premium modern furniture, smart electronics, and contemporary clothing.</p>
        <Link to="/shop" className="btn">Shop the Collection</Link>
      </div>

      {/* Shop by Category */}
      <h3 className="category-section-title">Shop by Category</h3>
      <div className="category-grid">
        {categories.map((cat) => (
          <div 
            key={cat.name} 
            className="category-card"
            onClick={() => navigate(`/shop?category=${cat.name}`)}
          >
            <div className="category-icon">{cat.icon}</div>
            <h4>{cat.name}</h4>
          </div>
        ))}
      </div>

      {/* Featured Products */}
      <h2 style={{ marginTop: '50px' }}>Featured Products</h2>
      {loading ? (
        <div style={{ textAlign: 'center', margin: '40px', color: 'var(--text-secondary)' }}>Loading Products...</div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* Benefits / Features Section */}
      <div className="features-section">
        <div className="features-grid">
          {features.map((feat, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon">{feat.icon}</div>
              <h4>{feat.title}</h4>
              <p>{feat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;