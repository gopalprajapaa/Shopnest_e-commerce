import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, addToCart } from '../redux/cartSlice';
import '../styles/cart.css';

const Cart = () => {
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRemove = (id, name) => {
    dispatch(removeFromCart(id));
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: { 
        message: `Removed "${name}" from cart.`,
        type: 'info' 
      }
    }));
  };

  const handleUpdateQty = (item, qty) => {
    if (qty > 0) {
      dispatch(addToCart({ ...item, qty }));
    }
  };

  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingCost = totalPrice > 499 ? 0 : 50;
  const grandTotal = totalPrice + shippingCost;

  return (
    <div className="cart-container">
      <h2>Your Shopping Cart</h2>
      {cartItems.length === 0 ? (
        <div style={{ 
          background: 'var(--bg-secondary)', 
          border: '1px solid var(--glass-border)', 
          borderRadius: '16px', 
          padding: '60px 40px', 
          textAlign: 'center',
          maxWidth: '500px',
          margin: '40px auto'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px', color: 'var(--text-muted)' }}>🛒</div>
          <h3 style={{ marginBottom: '12px' }}>Your cart is empty</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', fontSize: '0.95rem' }}>
            Before you can checkout, you must add some products to your shopping cart. You will find lots of interesting products on our Shop page.
          </p>
          <Link to="/shop" className="btn">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Cart Items List */}
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.productId} className="cart-item">
                <img src={item.imageUrl} alt={item.name} className="cart-item-image" />
                <div className="cart-item-details">
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p>₹{item.price.toLocaleString('en-IN')}</p>
                  </div>
                  
                  <div className="qty-controls">
                    <button onClick={() => handleUpdateQty(item, item.qty - 1)}>-</button>
                    <span>{item.qty}</span>
                    <button onClick={() => handleUpdateQty(item, item.qty + 1)}>+</button>
                  </div>

                  <button onClick={() => handleRemove(item.productId, item.name)} className="btn-remove">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary Card */}
          <div className="cart-summary">
            <h3>Order Summary</h3>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping Fee</span>
              <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost.toFixed(2)}`}</span>
            </div>
            
            {shippingCost > 0 && (
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', textAlign: 'right', marginTop: '-10px' }}>
                Add ₹{(500 - totalPrice).toFixed(2)} more for FREE shipping!
              </div>
            )}
            
            <div className="summary-row total">
              <span>Total Cost</span>
              <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            
            <button onClick={() => navigate('/checkout')} className="btn btn-checkout">
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;