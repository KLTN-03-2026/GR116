const express = require('express');
const router = express.Router();
const { 
  createJob, getJobs, getMyJobs, getJobById, updateJob, searchJobs, 
  getSimilarJobs, getMarketStats, auditJobDescription
} = require('../controllers/jobController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');

const { jobValidationRules, validate } = require('../middlewares/validator');

router.get('/market-stats', getMarketStats);
router.get('/', getJobs);
router.get('/my', authMiddleware, authorize(['client', 'admin']), getMyJobs);
router.get('/search', searchJobs);
router.get('/:id', getJobById);
router.get('/:id/similar', getSimilarJobs);
router.post('/audit', authMiddleware, authorize(['client', 'admin']), auditJobDescription);
router.post('/', authMiddleware, authorize(['client', 'admin']), jobValidationRules(), validate, createJob);
router.put('/:id', authMiddleware, authorize(['client', 'admin']), updateJob);

module.exports = router;
