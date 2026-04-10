const express = require('express');
const router = express.Router();
const { toggleFavorite, getMyFavorites } = require('../controllers/favoriteController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/toggle', authMiddleware, toggleFavorite);
router.get('/', authMiddleware, getMyFavorites);
router.get('/me', authMiddleware, getMyFavorites);

module.exports = router;
