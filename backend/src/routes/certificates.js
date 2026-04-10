const express = require('express');
const router = express.Router();
const { uploadCertificate, getMyCertificates, approveCertificate, getUserCertificates } = require('../controllers/certificateController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');
const { checkFileSizeLimit } = require('../middlewares/fileSizeMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    cb(null, `cert-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });

router.post('/', authMiddleware, checkFileSizeLimit, upload.single('certificate'), uploadCertificate);
router.get('/me', authMiddleware, getMyCertificates);
router.get('/user/:id', authMiddleware, getUserCertificates);
router.put('/:id/approve', authMiddleware, authorize(['admin']), approveCertificate);

module.exports = router;
