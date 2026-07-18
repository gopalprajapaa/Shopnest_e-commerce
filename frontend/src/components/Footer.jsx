import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for subscribing to our newsletter!');
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Brand Column */}
        <div className="footer-column">
          <div className="footer-logo">
            ShopNest<span>.</span>
          </div>
          <p>
            Experience premium curated products tailored for your contemporary living spaces and everyday needs.
          </p>
        </div>

        {/* Quick Links Column */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <div className="footer-links">
            <Link to="/shop" className="footer-link">Shop Collection</Link>
            <Link to="/about" className="footer-link">About Our Nest</Link>
            <Link to="/return" className="footer-link">Return & Exchanges</Link>
            <Link to="/disclaimer" className="footer-link">Legal Disclaimer</Link>
          </div>
        </div>

        {/* Newsletter Column */}
        <div className="footer-column">
          <h3>Stay Connected</h3>
          <p>Subscribe to receive special offers, product announcements, and curated design tips.</p>
          <form onSubmit={handleNewsletterSubmit} className="footer-newsletter-form">
            <input 
              type="email" 
              placeholder="Your email address" 
              className="footer-newsletter-input"
              required 
            />
            <button type="submit" className="btn" style={{ padding: '10px 16px' }}>Join</button>
          </form>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div>
          &copy; {new Date().getFullYear()} ShopNest. All rights reserved.
        </div>
        <div className="footer-bottom-links">
          <span style={{ fontSize: '0.85rem' }}>Designed with Passion.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;