import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import '../styles/product.css';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    dispatch(addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      qty: 1
    }));
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: `Successfully added "${product.name}" to cart!`,
        type: 'success' 
      }
    }));
  };

  const renderStars = (rating = 4.5) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 !== 0;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<span key={i} className="star-filled">★</span>);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<span key={i} className="star-half">★</span>);
      } else {
        stars.push(<span key={i} className="star-empty">☆</span>);
      }
    }
    return stars;
  };

  return (
    <div className="product-card glass-card">
      <Link to={`/product/${product._id}`} className="product-card-link">
        <div className="product-image-container">
          <img src={product.imageUrl} alt={product.name} className="product-image" />
          <span className="product-category-badge">{product.category}</span>
        </div>
        <div className="product-info">
          <h3>{product.name}</h3>
          
          <div className="product-rating">
            <div className="stars-container">
              {renderStars(product.ratings)}
            </div>
            <span className="reviews-count">({product.numReviews || 0})</span>
          </div>

          <div className="product-card-footer">
            <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
            <button onClick={handleQuickAdd} className="btn-quick-add" aria-label="Add to Cart">
              Add +
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;