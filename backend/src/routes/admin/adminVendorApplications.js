const express = require('express');
const router = express.Router();
const {
  getVendorApplications,
  getApplicationDetails,
  approveApplication,
  rejectApplication,
  requestMoreInfo,
  getApplicationStats
} = require('../../controllers/adminVendorApplicationController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');

router.get('/stats', requireAuth, requireAdminRole, getApplicationStats);
router.get('/', requireAuth, requireAdminRole, getVendorApplications);
router.get('/:id', requireAuth, requireAdminRole, getApplicationDetails);
router.put('/:id/approve', requireAuth, requireAdminRole, approveApplication);
router.put('/:id/reject', requireAuth, requireAdminRole, rejectApplication);
router.put('/:id/request-info', requireAuth, requireAdminRole, requestMoreInfo);

module.exports = router;
