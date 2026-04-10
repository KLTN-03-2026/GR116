const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middlewares/authMiddleware');
const {
  createMilestones,
  submitProof,
  approveMilestone,
  getContractMilestones
} = require('../controllers/milestoneController');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/proofs');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

router.use(authMiddleware);

router.get('/contract/:contractId', getContractMilestones);
router.post('/bulk', createMilestones);
router.put('/:milestoneId/submit-proof', upload.single('proofFile'), submitProof);
router.put('/:milestoneId/approve', approveMilestone);

module.exports = router;
