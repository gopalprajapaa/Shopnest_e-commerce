import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import '../styles/product.css';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  
  const categoryParam = searchParams.get('category') || 'All';
  const categories = ['All', 'Electronics', 'Furniture', 'Clothing'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleCategorySelect = (cat) => {
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearch('');
    searchParams.delete('category');
    setSearchParams(searchParams);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) || 
                          product.category.toLowerCase().includes(search.toLowerCase()) ||
                          product.description.toLowerCase().includes(search.toLowerCase());
                          
    const matchesCategory = categoryParam === 'All' || product.category.toLowerCase() === categoryParam.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="shop-container">
      <h2>Discover Our Collection</h2>
      
      {/* Search and Category Chips */}
      <div className="search-bar-container">
        <input 
          type="text" 
          placeholder="Search items by name, category, or description..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-bar"
        />
      </div>

      <div className="category-chips">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategorySelect(cat)}
            className={`chip ${categoryParam.toLowerCase() === cat.toLowerCase() ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Loading Products...</div>
      ) : filteredProducts.length === 0 ? (
        <div style={{ 
          background: 'var(--bg-secondary)', 
          border: '1px solid var(--glass-border)', 
          borderRadius: '16px', 
          padding: '60px 40px', 
          textAlign: 'center',
          maxWidth: '500px',
          margin: '40px auto'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px', color: 'var(--text-muted)' }}>🔍</div>
          <h3 style={{ marginBottom: '10px' }}>No products found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', fontSize: '0.95rem' }}>
            We couldn't find any products matching your current search criteria. Try modifying your filters.
          </p>
          <button onClick={handleResetFilters} className="btn">
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;