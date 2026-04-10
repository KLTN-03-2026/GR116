const express = require('express');
const router = express.Router();
const { createPaymentUrl, vnpayReturn, vnpayIpn } = require('../controllers/vnpayController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/create-payment-url', authMiddleware, createPaymentUrl);
router.get('/vnpay_return', vnpayReturn);
router.get('/vnpay_ipn', vnpayIpn);

module.exports = router;
