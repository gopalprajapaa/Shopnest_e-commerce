const express = require('express');
const { 
  registerUser, 
  loginUser, 
  getUsers, 
  verifyOTP, 
  resendOTP, 
  forgotPassword, 
  resetPassword, 
  changePassword 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/change-password', protect, changePassword);
router.get('/users', protect, admin, getUsers);

module.exports = router;