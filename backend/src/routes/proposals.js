const express = require('express');
const router = express.Router();
const { submitProposal, getJobProposals, acceptProposal, getMyProposals } = require('../controllers/proposalController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, getMyProposals);
router.post('/', authMiddleware, authorize(['freelancer']), submitProposal);
router.get('/job/:jobId', authMiddleware, getJobProposals);
router.put('/:id/accept', authMiddleware, authorize(['client']), acceptProposal);

module.exports = router;
