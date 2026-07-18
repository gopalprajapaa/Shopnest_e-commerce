const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const sendEmail = require('../utils/sendEmail');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user & send OTP
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      otp,
      otpExpire
    });

    if (user) {
      // Send OTP Email
      const message = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px;">
          <h2 style="color: #ea580c; text-align: center;">Welcome to ShopNest!</h2>
          <p>Hi ${name},</p>
          <p>Thank you for registering. Please verify your email address to active your account.</p>
          <div style="background-color: #f4f4f5; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0;">
            <p style="font-size: 14px; color: #71717a; margin: 0 0 10px 0;">Your Verification OTP</p>
            <span style="font-size: 32px; font-weight: bold; color: #18181b; letter-spacing: 4px;">${otp}</span>
          </div>
          <p style="font-size: 12px; color: #a1a1aa; text-align: center;">This OTP is valid for 10 minutes. If you did not register for an account, please ignore this email.</p>
        </div>
      `;

      await sendEmail({
        email: user.email,
        subject: 'ShopNest - Verify Your Email (OTP)',
        message
      });

      res.status(201).json({
        success: true,
        message: 'Registration successful! Verification OTP sent to email.',
        email: user.email
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify OTP for account activation
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Account is already verified' });
    }

    // Check if OTP matches and is not expired
    if (user.otp === otp && user.otpExpire > Date.now()) {
      user.isVerified = true;
      user.otp = undefined;
      user.otpExpire = undefined;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Account verified successfully!',
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid or expired OTP' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend registration OTP
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Account is already verified' });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send OTP Email
    const message = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px;">
        <h2 style="color: #ea580c; text-align: center;">Verify Your ShopNest Account</h2>
        <p>Hi ${user.name},</p>
        <p>You requested a new verification OTP. Use the code below to complete registration.</p>
        <div style="background-color: #f4f4f5; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0;">
          <p style="font-size: 14px; color: #71717a; margin: 0 0 10px 0;">Your New Verification OTP</p>
          <span style="font-size: 32px; font-weight: bold; color: #18181b; letter-spacing: 4px;">${otp}</span>
        </div>
        <p style="font-size: 12px; color: #a1a1aa; text-align: center;">This OTP is valid for 10 minutes.</p>
      </div>
    `;

    await sendEmail({
      email: user.email,
      subject: 'ShopNest - Resend OTP Verification',
      message
    });

    res.status(200).json({ success: true, message: 'New OTP sent to email!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Check if user email is verified
      if (!user.isVerified) {
        // Send a new OTP automatically on attempt
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        const message = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px;">
            <h2 style="color: #ea580c; text-align: center;">Verify Your Account</h2>
            <p>Hi ${user.name},</p>
            <p>Your account is not yet verified. Please enter the OTP below to complete verification.</p>
            <div style="background-color: #f4f4f5; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0;">
              <span style="font-size: 32px; font-weight: bold; color: #18181b; letter-spacing: 4px;">${otp}</span>
            </div>
          </div>
        `;
        await sendEmail({
          email: user.email,
          subject: 'ShopNest - Verify Your Account',
          message
        });

        return res.status(403).json({
          verified: false,
          email: user.email,
          message: 'Account not verified. A verification OTP has been sent to your email.'
        });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'No user found with this email' });
    }

    // Generate reset OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send Reset OTP Email
    const message = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; border-radius: 8px;">
        <h2 style="color: #ea580c; text-align: center;">Reset Your ShopNest Password</h2>
        <p>Hi ${user.name},</p>
        <p>You requested to reset your password. Use the verification OTP below to set a new password.</p>
        <div style="background-color: #f4f4f5; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0;">
          <p style="font-size: 14px; color: #71717a; margin: 0 0 10px 0;">Password Reset OTP</p>
          <span style="font-size: 32px; font-weight: bold; color: #18181b; letter-spacing: 4px;">${otp}</span>
        </div>
        <p style="font-size: 12px; color: #a1a1aa; text-align: center;">If you did not request this, please secure your account immediately.</p>
      </div>
    `;

    await sendEmail({
      email: user.email,
      subject: 'ShopNest - Password Reset OTP',
      message
    });

    res.status(200).json({ success: true, message: 'Password reset OTP sent to email!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password using OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify OTP
    if (user.resetPasswordOtp === otp && user.resetPasswordOtpExpire > Date.now()) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      user.resetPasswordOtp = undefined;
      user.resetPasswordOtpExpire = undefined;
      await user.save();

      res.status(200).json({ success: true, message: 'Password reset successful! You can now log in.' });
    } else {
      res.status(400).json({ message: 'Invalid or expired reset OTP' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Change Password (Logged In)
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (user && (await bcrypt.compare(currentPassword, user.password))) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      await user.save();

      res.status(200).json({ success: true, message: 'Password updated successfully!' });
    } else {
      res.status(400).json({ message: 'Invalid current password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOTP,
  resendOTP,
  forgotPassword,
  resetPassword,
  changePassword,
  getUsers
};