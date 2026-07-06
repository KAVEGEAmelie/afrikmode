const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const db = require('../config/database');

/**
 * @desc    Get all coupons
 * @route   GET /api/admin/coupons
 * @access  Private/Admin
 */
const getCoupons = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  // Query pour compter le total (sans groupBy)
  let countQuery = db('coupons');
  if (status) countQuery = countQuery.where('coupons.status', status);
  if (type) countQuery = countQuery.where('coupons.discount_type', type);
  
  // Query pour récupérer les données (avec groupBy)
  let dataQuery = db('coupons')
    .select([
      'coupons.*',
      db.raw('COUNT(DISTINCT orders.id) as usage_count')
    ])
    .leftJoin('orders', 'orders.coupon_code', 'coupons.code')
    .groupBy('coupons.id');

  if (status) dataQuery = dataQuery.where('coupons.status', status);
  if (type) dataQuery = dataQuery.where('coupons.discount_type', type);

  // Exécution en parallèle
  const [countResult, coupons] = await Promise.all([
    countQuery.count('* as count').first(),
    dataQuery.limit(limitNum).offset(offset)
  ]);

  const total = parseInt(countResult.count) || 0;
  const pages = Math.ceil(total / limitNum);

  res.json({
    success: true,
    data: coupons.map(coupon => ({
      ...coupon,
      usageCount: parseInt(coupon.usage_count)
    })),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages,
      hasNextPage: pageNum < pages,
      hasPrevPage: pageNum > 1
    }
  });
});

/**
 * @desc    Create new coupon
 * @route   POST /api/admin/coupons
 * @access  Private/Admin
 */
const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    discount_type,
    discount_value,
    min_purchase_amount,
    max_discount_amount,
    valid_from,
    valid_until,
    usage_limit,
    usage_limit_per_user,
    applicable_to,
    applicable_ids,
    description
  } = req.body;

  // Vérifier si le code existe déjà
  const existing = await db('coupons')
    .where({ code: code.toUpperCase() })
    .whereNull('deleted_at')
    .first();

  if (existing) {
    throw commonErrors.conflict('Ce code promo existe déjà');
  }

  // Validation
  if (!['percentage', 'fixed'].includes(discount_type)) {
    throw commonErrors.badRequest('Type de réduction invalide');
  }

  if (discount_type === 'percentage' && (discount_value < 0 || discount_value > 100)) {
    throw commonErrors.badRequest('Le pourcentage doit être entre 0 et 100');
  }

  if (discount_value <= 0) {
    throw commonErrors.badRequest('La valeur de réduction doit être positive');
  }

  const [coupon] = await db('coupons')
    .insert({
      code: code.toUpperCase(),
      discount_type,
      discount_value,
      min_purchase_amount: min_purchase_amount || 0,
      max_discount_amount,
      valid_from: valid_from || new Date(),
      valid_until,
      usage_limit,
      usage_limit_per_user: usage_limit_per_user || 1,
      applicable_to: applicable_to || 'all',
      applicable_ids: applicable_ids ? JSON.stringify(applicable_ids) : null,
      description,
      status: 'active',
      created_by: req.user.id
    })
    .returning('*');

  res.status(201).json({
    success: true,
    message: 'Coupon créé avec succès',
    data: coupon
  });
});

/**
 * @desc    Update coupon
 * @route   PUT /api/admin/coupons/:id
 * @access  Private/Admin
 */
const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const coupon = await db('coupons')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!coupon) {
    throw commonErrors.notFound('Coupon introuvable');
  }

  // Ne pas permettre de modifier le code
  delete updates.code;
  delete updates.id;
  delete updates.created_at;
  delete updates.created_by;

  const [updated] = await db('coupons')
    .where({ id })
    .update({
      ...updates,
      updated_at: db.fn.now(),
      updated_by: req.user.id
    })
    .returning('*');

  res.json({
    success: true,
    message: 'Coupon mis à jour avec succès',
    data: updated
  });
});

/**
 * @desc    Delete coupon
 * @route   DELETE /api/admin/coupons/:id
 * @access  Private/Admin
 */
const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const coupon = await db('coupons')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!coupon) {
    throw commonErrors.notFound('Coupon introuvable');
  }

  await db('coupons')
    .where({ id })
    .update({
      deleted_at: db.fn.now(),
      deleted_by: req.user.id
    });

  res.json({
    success: true,
    message: 'Coupon supprimé avec succès'
  });
});

/**
 * @desc    Get coupon stats
 * @route   GET /api/admin/coupons/:id/stats
 * @access  Private/Admin
 */
const getCouponStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const coupon = await db('coupons')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!coupon) {
    throw commonErrors.notFound('Coupon introuvable');
  }

  const [usageStats] = await db('orders')
    .where('coupon_code', coupon.code)
    .count('* as total_uses')
    .sum('coupon_discount as total_discount')
    .sum('total_amount as total_revenue');

  const uniqueUsers = await db('orders')
    .where('coupon_code', coupon.code)
    .countDistinct('user_id as count')
    .first();

  res.json({
    success: true,
    data: {
      coupon,
      stats: {
        totalUses: parseInt(usageStats.total_uses),
        totalDiscount: parseFloat(usageStats.total_discount || 0),
        totalRevenue: parseFloat(usageStats.total_revenue || 0),
        uniqueUsers: parseInt(uniqueUsers.count)
      }
    }
  });
});

module.exports = {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponStats
};
