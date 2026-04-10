const express = require('express');
const router = express.Router();
const { submitFeedback } = require('../controllers/feedbackController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, submitFeedback);

module.exports = router;
