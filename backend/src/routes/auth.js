const express = require('express');
const router = express.Router();
const { register, login, logout, secretAdminRegister, forgotPassword, resetPassword } = require('../controllers/authController');

const { registerValidationRules, loginValidationRules, validate } = require('../middlewares/validator');
const { authLimiter } = require('../middlewares/rateLimitMiddleware');

router.post('/register', authLimiter, registerValidationRules(), validate, register);
router.post('/login', authLimiter, loginValidationRules(), validate, login);
router.post('/secret-admin-register', authLimiter, secretAdminRegister);
router.post('/logout', logout);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

module.exports = router;
