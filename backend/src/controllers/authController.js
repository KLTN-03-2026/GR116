const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User } = require('../models');
const { Op } = require('sequelize');
const { sendEmail, getForgotPasswordTemplate } = require('../utils/emailService');
require('dotenv').config();

const register = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    // Check if registration is enabled
    const { Setting } = require('../models');
    const settings = await Setting.findOne();
    if (settings && !settings.registrationEnabled && role !== 'admin') {
      return res.status(403).json({ message: 'Tính năng đăng ký hiện đang tạm khóa bởi quản trị viên.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email đã được sử dụng.' });
    }

    // Check password length against security policy
    const minLen = settings?.minPasswordLength || 6;
    if (password.length < minLen) {
      return res.status(400).json({ message: `Mật khẩu phải có ít nhất ${minLen} ký tự theo chính sách bảo mật.` });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: role || 'freelancer',
    });

    res.status(201).json({
      message: 'Đăng ký thành công.',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Register Error:', error);
    // Expose the actual error for easier debugging
    const msg = error?.errors?.[0]?.message || error?.message || 'Lỗi hệ thống khi đăng ký.';
    res.status(500).json({ message: msg });
  }
};

const secretAdminRegister = async (req, res) => {
  try {
    const { fullName, email, password, secretKey } = req.body;

    // Direct check for secret key (should be in env for security)
    const MASTER_SECRET = process.env.SECRET_ADMIN_KEY || 'antigravity_secret_123';
    
    if (secretKey !== MASTER_SECRET) {
      return res.status(403).json({ message: 'Mã bí mật không chính xác.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email đã được sử dụng.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: 'admin', // Force admin role
    });

    res.status(201).json({
      message: 'Đã tạo tài khoản Admin thành công!',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Secret Admin Register Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check user exists
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    // Valid password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác.' });
    }

    // Generate JWT with dynamic session timeout
    const { Setting } = require('../models');
    const settings = await Setting.findOne();
    const expiresIn = settings?.sessionTimeout || 86400; // Default to 24h (in seconds) if not set

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: parseInt(expiresIn) }
    );

    res.json({
      message: 'Đăng nhập thành công.',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng nhập.' });
  }
};

const logout = async (req, res) => {
  // Client-side usually handles logout by discarding the token
  res.json({ message: 'Đăng xuất thành công.' });
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy tài khoản với email này.' });
    }

    // Generate reset token
    const token = crypto.randomBytes(20).toString('hex');
    const expires = Date.now() + 3600000; // 1 hour

    // Save token to database
    user.resetPasswordToken = token;
    user.resetPasswordExpires = expires;
    await user.save();

    // Send email
    const resetLink = `http://localhost:5173/reset-password/${token}`;
    const htmlTemplate = getForgotPasswordTemplate(user.fullName, resetLink);
    
    await sendEmail(
      user.email,
      'Yêu cầu đặt lại mật khẩu - Freelancer AI',
      `Chào ${user.fullName}, vui lòng nhấp vào liên kết sau để đặt lại mật khẩu: ${resetLink}`,
      htmlTemplate
    );

    res.json({ message: 'Email hướng dẫn đặt lại mật khẩu đã được gửi.' });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi gửi email đặt lại mật khẩu.' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { [Op.gt]: Date.now() },
      },
    });

    if (!user) {
      return res.status(400).json({ message: 'Mã xác thực không hợp lệ hoặc đã hết hạn.' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Mật khẩu của bạn đã được thay đổi thành công!' });
  } catch (error) {
    console.error('Reset Password Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi đặt lại mật khẩu.' });
  }
};

module.exports = { register, login, logout, secretAdminRegister, forgotPassword, resetPassword };
