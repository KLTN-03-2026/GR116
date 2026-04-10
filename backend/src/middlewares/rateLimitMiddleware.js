const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 1000, // Increased limit to 1000 requests per windowMs to prevent 429 errors in admin dashboard
	standardHeaders: true, 
	legacyHeaders: false,
    message: {
        message: 'Quá nhiều yêu cầu từ IP này, vui lòng thử lại sau 15 phút.'
    }
});

const authLimiter = rateLimit({
	windowMs: 60 * 60 * 1000, // 1 hour
	max: 10, // Limit each IP to 10 login/register requests per hour
	standardHeaders: true,
	legacyHeaders: false,
    message: {
        message: 'Quá nhiều yêu cầu xác thực. Vui lòng thử lại sau 1 giờ.'
    }
});

module.exports = { apiLimiter, authLimiter };
