const { Setting } = require('../models');

const checkFileSizeLimit = async (req, res, next) => {
  try {
    const contentLength = req.headers['content-length'];
    if (!contentLength) return next();

    const settings = await Setting.findOne();
    const maxMB = settings?.maxFileUploadSize || 50;
    const maxBytes = maxMB * 1024 * 1024;

    if (parseInt(contentLength) > maxBytes) {
      return res.status(413).json({ 
        message: `Dung lượng file vượt quá giới hạn cho phép của hệ thống (${maxMB}MB).` 
      });
    }
    next();
  } catch (error) {
    next();
  }
};

module.exports = { checkFileSizeLimit };
