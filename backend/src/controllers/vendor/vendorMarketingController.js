const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');

/**
 * @desc    Get marketing campaigns
 * @route   GET /api/vendor/marketing/campaigns
 * @access  Private/Vendor
 */
exports.getCampaigns = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Table marketing_campaigns doesn't exist yet - return empty array
    successResponse(res, {
      campaigns: [],
      pagination: { page: parseInt(page), limit: parseInt(limit), total: 0, pages: 0 }
    }, 'Campaigns retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create campaign
 * @route   POST /api/vendor/marketing/campaigns
 * @access  Private/Vendor
 */
exports.createCampaign = async (req, res, next) => {
  try {
    // Table marketing_campaigns doesn't exist yet
    throw new AppError('Marketing campaigns feature is not available yet', 501);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get coupons
 * @route   GET /api/vendor/marketing/coupons
 * @access  Private/Vendor
 */
exports.getCoupons = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = db('coupons')
      .where('created_by', vendorId);

    if (status) query = query.where('status', status);

    const [{ count: total }] = await query.clone().count('* as count');
    const coupons = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .select('*');

    successResponse(res, {
      coupons,
      pagination: { page: parseInt(page), limit: parseInt(limit), total: parseInt(total), pages: Math.ceil(total / limit) }
    }, 'Coupons retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create coupon
 * @route   POST /api/vendor/marketing/coupons
 * @access  Private/Vendor
 */
exports.createCoupon = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { code, type, value, min_purchase, max_discount, start_date, end_date, usage_limit } = req.body;

    // Check if code already exists
    const existing = await db('coupons').where('code', code).first();
    if (existing) throw new AppError('Coupon code already exists', 400);

    const [couponId] = await db('coupons').insert({
      created_by: vendorId,
      tenant_id: vendorId,
      code: code.toUpperCase(),
      name: code.toUpperCase(),
      type,
      value,
      min_order_amount: min_purchase || 0,
      max_discount_amount: max_discount,
      start_date,
      end_date,
      usage_limit,
      is_active: true,
      created_at: db.fn.now()
    });

    const coupon = await db('coupons').where('id', couponId).first();
    successResponse(res, { coupon }, 'Coupon created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get marketing stats
 * @route   GET /api/vendor/marketing/stats
 * @access  Private/Vendor
 */
exports.getMarketingStats = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    let active_coupons = 0;
    let total_coupon_usage = 0;
    let coupon_revenue = 0;

    if (storeIds.length > 0) {
      // Active coupons (check if table exists by trying the query)
      try {
        const couponCount = await db('coupons')
          .where('created_by', vendorId)
          .where('is_active', true)
          .whereNull('deleted_at')
          .count('* as active_coupons')
          .first();
        active_coupons = parseInt(couponCount?.active_coupons) || 0;
      } catch (err) {
        // Table might not exist or structure is different
        active_coupons = 0;
      }

      // Orders with coupons
      try {
        const couponOrders = await db('orders as o')
          .join('order_items as oi', 'o.id', 'oi.order_id')
          .join('products as p', 'oi.product_id', 'p.id')
          .whereIn('p.store_id', storeIds)
          .whereNotNull('o.coupon_code')
          .where('o.coupon_code', '!=', '')
          .whereNull('o.deleted_at')
          .select(
            db.raw('COUNT(*) as usage'),
            db.raw('SUM(coupon_discount) as total_discount'),
            db.raw('SUM(total_amount) as revenue')
          )
          .first();

        total_coupon_usage = parseInt(couponOrders?.usage) || 0;
        coupon_revenue = parseFloat(couponOrders?.revenue) || 0;
      } catch (err) {
        total_coupon_usage = 0;
        coupon_revenue = 0;
      }
    }

    successResponse(res, {
      active_campaigns: 0, // Table marketing_campaigns doesn't exist yet
      active_coupons,
      total_coupon_usage,
      coupon_revenue
    }, 'Marketing stats retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update campaign
 * @route   PUT /api/vendor/marketing/campaigns/:id
 * @access  Private/Vendor
 */
exports.updateCampaign = async (req, res, next) => {
  try {
    // Table marketing_campaigns doesn't exist yet
    throw new AppError('Marketing campaigns feature is not available yet', 501);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete campaign
 * @route   DELETE /api/vendor/marketing/campaigns/:id
 * @access  Private/Vendor
 */
exports.deleteCampaign = async (req, res, next) => {
  try {
    // Table marketing_campaigns doesn't exist yet
    throw new AppError('Marketing campaigns feature is not available yet', 501);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle coupon status
 * @route   PATCH /api/vendor/marketing/coupons/:id/toggle
 * @access  Private/Vendor
 */
exports.toggleCouponStatus = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const coupon = await db('coupons')
      .where('id', id)
      .where('created_by', vendorId)
      .first();

    if (!coupon) throw new AppError('Coupon not found', 404);

    const newStatus = coupon.status === 'active' ? 'inactive' : 'active';
    await db('coupons')
      .where('id', id)
      .update({ status: newStatus, updated_at: db.fn.now() });

    const updated = await db('coupons').where('id', id).first();
    successResponse(res, { coupon: updated }, 'Coupon status updated successfully');
  } catch (error) {
    next(error);
  }
};
