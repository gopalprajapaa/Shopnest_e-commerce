import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { clearCart } from '../redux/cartSlice';
import '../styles/cart.css';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: '', street: '', city: '', postalCode: '', country: ''
  });

  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingCost = totalPrice > 499 ? 0 : 50;
  const grandTotal = totalPrice + shippingCost;

  const handlePayment = async () => {
    try {
      const orderRes = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: grandTotal })
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        const fallback = window.confirm("Razorpay keys unconfigured on backend. Use Student Bypass Mode to place test order?");
        if (fallback) {
          return bypassPayment();
        } else {
          return alert("Payment failed to initialize");
        }
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ShopNest',
        description: 'Order Purchase',
        order_id: orderData.id,
        method: {
          netbanking: true,
          card: true,
          wallet: true,
          emandate: false,
          recurring: false,
          emi: false
        },
        handler: async function (response) {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
          if (verifyRes.ok) {
            const saveOrderRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
              },
              body: JSON.stringify({
                items: cartItems,
                totalAmount: grandTotal,
                address,
                paymentId: response.razorpay_payment_id
              })
            });

            if (saveOrderRes.ok) {
              dispatch(clearCart());
              navigate('/ordersuccess');
            } else {
              alert('Order saving failed');
            }
          } else {
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: address.fullName || 'Test User',
          email: user?.email || 'test@example.com',
          contact: '+919999999999'
        },
        notes: {
          note_key_1: 'ShopNest Test Order',
          address: address.street || 'Test Address'
        },
        theme: {
          color: '#f97316'
        },
        modal: {
          ondismiss: () => {
            console.log('Payment dialog closed');
          }
        }
      };
      
      const rzp1 = new window.Razorpay(options);
      
      rzp1.on('payment.failed', function(response) {
        console.error('Razorpay Error:', response);
        alert(`Payment failed: ${response.error.description}`);
      });
      
      rzp1.open();
    } catch (error) {
      console.error(error);
    }
  };

  const bypassPayment = async () => {
    const saveOrderRes = await fetch('/api/orders', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({
        items: cartItems,
        totalAmount: grandTotal,
        address,
        paymentId: 'bypass_txn_' + Date.now()
      })
    });
    if (saveOrderRes.ok) {
      dispatch(clearCart());
      navigate('/ordersuccess');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login first");
      navigate('/login');
      return;
    }
    handlePayment();
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', margin: '80px auto', padding: '20px' }}>
        <h3>Your checkout is empty.</h3>
        <p style={{ color: 'var(--text-secondary)', margin: '15px 0 25px' }}>Add items to your cart before proceeding.</p>
        <Link to="/shop" className="btn">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h2>Checkout</h2>
      
      <div className="checkout-layout">
        {/* Left Side: Shipping Address Form */}
        <div className="checkout-form-container">
          <form onSubmit={handleSubmit} className="shipping-form">
            <h3>Shipping Address</h3>
            
            <input 
              type="text" 
              placeholder="Full Name" 
              required 
              value={address.fullName} 
              onChange={(e) => setAddress({...address, fullName: e.target.value})} 
            />
            
            <input 
              type="text" 
              placeholder="Street Address" 
              required 
              value={address.street} 
              onChange={(e) => setAddress({...address, street: e.target.value})} 
            />
            
            <div className="form-grid">
              <input 
                type="text" 
                placeholder="City" 
                required 
                value={address.city} 
                onChange={(e) => setAddress({...address, city: e.target.value})} 
              />
              <input 
                type="text" 
                placeholder="Postal Code" 
                required 
                value={address.postalCode} 
                onChange={(e) => setAddress({...address, postalCode: e.target.value})} 
              />
            </div>
            
            <input 
              type="text" 
              placeholder="Country" 
              required 
              value={address.country} 
              onChange={(e) => setAddress({...address, country: e.target.value})} 
            />
            
            <div style={{ marginTop: '20px' }}>
              <button type="submit" className="btn" style={{ width: '100%', padding: '16px' }}>
                Proceed to Payment
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Order Summary Sidebar */}
        <div className="checkout-summary-sidebar">
          <h3>Your Order</h3>
          
          <div className="checkout-items-list">
            {cartItems.map((item) => (
              <div key={item.productId} className="checkout-item-row">
                <img src={item.imageUrl} alt={item.name} />
                <div className="checkout-item-info">
                  <h5>{item.name}</h5>
                  <p>Qty: {item.qty}</p>
                </div>
                <div className="checkout-item-price">
                  ₹{(item.price * item.qty).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="summary-row">
              <span>Shipping Fee</span>
              <span>{shippingCost === 0 ? 'FREE' : `₹${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="summary-row total">
              <span>Total to Pay</span>
              <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;