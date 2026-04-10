const express = require('express');
const router = express.Router();
const { 
  generateContract, 
  getDraftContract, 
  getMyContracts, 
  getContractById, 
  updateContract, 
  signContract,
  completeContract 
} = require('../controllers/contractController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');

router.post('/', authMiddleware, authorize(['client', 'admin']), generateContract);
router.post('/draft', authMiddleware, authorize(['client', 'admin']), getDraftContract);
router.get('/', authMiddleware, getMyContracts);
router.get('/me', authMiddleware, getMyContracts);
router.get('/:id', authMiddleware, getContractById);
router.put('/:id', authMiddleware, updateContract);
router.put('/:id/sign', authMiddleware, authorize(['freelancer']), signContract);
router.put('/:id/complete', authMiddleware, authorize(['client']), completeContract);

module.exports = router;
