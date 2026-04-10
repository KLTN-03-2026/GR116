const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { 
  getProfile, 
  updateProfile, 
  uploadAvatar, 
  deleteProfile, 
  getPublicProfile, 
  searchProfiles, 
  getUserAnalytics 
} = require('../controllers/profileController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkFileSizeLimit } = require('../middlewares/fileSizeMiddleware');

const { profileValidationRules, validate } = require('../middlewares/validator');

// Absolute path to uploads dir (resolves to backend/uploads/ regardless of cwd)
const UPLOADS_DIR = path.join(__dirname, '../../uploads');

// Multer storage for avatar uploads
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    cb(null, `avatar-${req.user?.id || Date.now()}${path.extname(file.originalname)}`);
  }
});
const uploadAvatar_middleware = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Chỉ chấp nhận file ảnh.'), false);
  }
});

// Routes

router.get('/', authMiddleware, getProfile);
router.get('/me', authMiddleware, getProfile);
router.get('/analytics/me', authMiddleware, getUserAnalytics);
router.get('/analytics', authMiddleware, getUserAnalytics);
router.get('/search', authMiddleware, searchProfiles);
router.get('/:id', authMiddleware, getPublicProfile);
router.put('/', authMiddleware, profileValidationRules(), validate, updateProfile);
router.delete('/', authMiddleware, deleteProfile);
router.post('/avatar', authMiddleware, checkFileSizeLimit, uploadAvatar_middleware.single('avatar'), uploadAvatar);

module.exports = router;
