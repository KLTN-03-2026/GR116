const express = require('express');
const router = express.Router();
const { createReview, getReviews } = require('../controllers/reviewController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, createReview);
router.get('/:userId', authMiddleware, getReviews);

module.exports = router;
