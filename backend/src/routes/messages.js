const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations, markAsRead } = require('../controllers/messageController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.get('/conversations', authMiddleware, getConversations);
router.post('/mark-read/:contactId', authMiddleware, markAsRead);
router.post('/', authMiddleware, sendMessage);
router.get('/:contactId', authMiddleware, getMessages);

module.exports = router;
