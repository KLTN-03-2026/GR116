const express = require('express');
const router = express.Router();
const { 
  getSystemStats, 
  getUsers, 
  getAnalytics, 
  toggleUserLock, 
  updateUserRole, 
  getModerationQueue,
  moderateJob,
  getAllPayments,
  resolveReport,
  getAdminLogs,
  getCertificatesToVerify,
  verifyCertificate,
  getMatches,
  getMarketAnalysis
} = require('../controllers/adminController');
const { getSettings, updateSettings, triggerBackup, clearLogs } = require('../controllers/adminSettingsController');
const { globalSearch } = require('../controllers/adminSearchController');
const { authMiddleware, authorize } = require('../middlewares/authMiddleware');

router.use(authMiddleware);
router.use(authorize(['admin']));

router.get('/stats', getSystemStats);
router.get('/search', globalSearch);
router.get('/users', getUsers);
router.get('/analytics', getAnalytics);
router.get('/market-analysis', getMarketAnalysis);
router.put('/users/:id/toggle-lock', toggleUserLock);
router.put('/users/:id/role', updateUserRole);
router.get('/moderation-queue', getModerationQueue);
router.put('/jobs/:id/moderate', moderateJob);
router.get('/payments', getAllPayments);
router.put('/reports/:id/resolve', resolveReport);
router.get('/logs', getAdminLogs);
router.get('/certificates', getCertificatesToVerify);
router.put('/certificates/:id/verify', verifyCertificate);
router.get('/matches', getMatches);

// Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.post('/settings/backup', triggerBackup);
router.post('/settings/clear-logs', clearLogs);

module.exports = router;
