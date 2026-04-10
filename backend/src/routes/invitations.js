const express = require('express');
const router = express.Router();
const { sendInvite, generateInviteMessage, getInvitations, respondToInvite } = require('../controllers/invitationController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, authorize(['client', 'admin']), sendInvite);
router.post('/generate-message', authMiddleware, authorize(['client', 'admin']), generateInviteMessage);
router.get('/me', authMiddleware, authorize(['freelancer']), getInvitations);
router.put('/:id/respond', authMiddleware, authorize(['freelancer']), respondToInvite);

module.exports = router;
