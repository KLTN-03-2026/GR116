const { Setting } = require('../models');

const maintenanceMiddleware = async (req, res, next) => {
  try {
    // Skip check for admin routes and login/logout
    if (req.path.startsWith('/api/v1/admin') || 
        req.path === '/api/v1/auth/login' || 
        req.path === '/api/v1/auth/logout') {
      return next();
    }

    const settings = await Setting.findOne();
    if (settings && settings.maintenanceMode) {
      // Allow admins to bypass maintenance if we have their token already
      // But standard users get blocked
      if (req.user && req.user.role === 'admin') {
        return next();
      }

      return res.status(503).json({ 
        message: 'Hệ thống đang bảo trì. Vui lòng quay lại sau.',
        maintenance: true
      });
    }

    next();
  } catch (error) {
    next();
  }
};

module.exports = { maintenanceMiddleware };
