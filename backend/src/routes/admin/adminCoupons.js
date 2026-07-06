const express = require('express');
const router = express.Router();
const {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponStats
} = require('../../controllers/adminCouponController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');

router.get('/', requireAuth, requireAdminRole, getCoupons);
router.post('/', requireAuth, requireAdminRole, createCoupon);
router.put('/:id', requireAuth, requireAdminRole, updateCoupon);
router.delete('/:id', requireAuth, requireAdminRole, deleteCoupon);
router.get('/:id/stats', requireAuth, requireAdminRole, getCouponStats);

module.exports = router;
