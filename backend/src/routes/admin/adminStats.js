const express = require('express');
const router = express.Router();
const { getAdminStats } = require('../../controllers/adminStatsController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');

/**
 * @route   GET /api/admin/stats
 * @desc    Get admin dashboard statistics
 * @access  Private/Admin
 */
router.get('/', requireAuth, requireAdminRole, getAdminStats);

module.exports = router;
