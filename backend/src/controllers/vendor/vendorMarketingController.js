const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');

// Mapping type campagne (frontend) -> type coupon (table coupons)
const CAMPAIGN_TO_COUPON_TYPE = {
  percentage: 'percentage',
  flash: 'percentage',
  bundle: 'percentage',
  fixed: 'fixed_amount',
  shipping: 'free_shipping'
};

const computeStatus = (campaign) => {
  if (campaign.status === 'paused') return 'paused';
  const now = new Date();
  if (campaign.end_date && now > new Date(campaign.end_date)) return 'expired';
  if (campaign.start_date && now < new Date(campaign.start_date)) return 'scheduled';
  return 'active';
};

// Crée ou met à jour le coupon lié à une campagne (pour que le code marche au panier/checkout)
const syncCampaignCoupon = async (campaign, vendorId) => {
  if (!campaign.code) return null;

  const couponData = {
    code: campaign.code.toUpperCase().trim(),
    name: campaign.name,
    description: campaign.description || null,
    type: CAMPAIGN_TO_COUPON_TYPE[campaign.type] || 'percentage',
    value: parseFloat(campaign.value) || 0,
    min_order_amount: parseFloat(campaign.min_purchase) || 0,
    usage_limit: campaign.usage_limit || null,
    usage_limit_per_user: 1000,
    start_date: campaign.start_date || new Date(),
    end_date: campaign.end_date || new Date(Date.now() + 30 * 24 * 3600 * 1000),
    is_active: computeStatus(campaign) === 'active',
    allowed_user_roles: JSON.stringify(['user', 'customer', 'client']),
    created_by: vendorId,
    tenant_id: null,
    updated_at: db.fn.now()
  };

  if (campaign.coupon_id) {
    await db('coupons').where('id', campaign.coupon_id).update(couponData);
    return campaign.coupon_id;
  }

  const [inserted] = await db('coupons').insert(couponData).returning('id');
  return inserted.id || inserted;
};

/**
 * @desc    Get marketing campaigns
 * @route   GET /api/vendor/marketing/campaigns
 * @access  Private/Vendor
 */
exports.getCampaigns = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    const rows = await db('marketing_campaigns as mc')
      .leftJoin('coupons as cp', 'mc.coupon_id', 'cp.id')
      .where('mc.vendor_id', vendorId)
      .orderBy('mc.created_at', 'desc')
      .select('mc.*', 'cp.used_count as usage_count');

    const campaigns = rows.map(c => ({
      ...c,
      value: parseFloat(c.value) || 0,
      discount: parseFloat(c.value) || 0,
      usage_count: parseInt(c.usage_count) || 0,
      status: computeStatus(c)
    }));

    successResponse(res, campaigns, 'Campaigns retrieved successfully');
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
    const vendorId = req.user.vendorId || req.user.id;
    const { name, type, value, discount, code, description, status, start_date, end_date, usage_limit, min_purchase } = req.body;

    if (!name || !type) throw new AppError('Nom et type de promotion requis', 400);

    const normalizedCode = code ? code.toUpperCase().trim() : null;
    if (normalizedCode) {
      const existing = await db('coupons').where('code', normalizedCode).first();
      if (existing) throw new AppError('Ce code promo existe déjà', 400);
    }

    const campaignData = {
      vendor_id: vendorId,
      name: name.trim(),
      type,
      value: parseFloat(value ?? discount) || 0,
      code: normalizedCode,
      description: description || null,
      status: status || 'active',
      start_date: start_date || new Date(),
      end_date: end_date || new Date(Date.now() + 30 * 24 * 3600 * 1000),
      usage_limit: usage_limit || null,
      min_purchase: parseFloat(min_purchase) || 0
    };

    const couponId = await syncCampaignCoupon(campaignData, vendorId);
    campaignData.coupon_id = couponId;

    const [campaign] = await db('marketing_campaigns').insert(campaignData).returning('*');
    successResponse(res, { campaign }, 'Campaign created successfully', 201);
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

    const campaigns = await db('marketing_campaigns')
      .where('vendor_id', vendorId)
      .select('*');

    const activeCampaigns = campaigns.filter(c => {
      if (c.status === 'paused') return false;
      const now = new Date();
      if (c.end_date && now > new Date(c.end_date)) return false;
      if (c.start_date && now < new Date(c.start_date)) return false;
      return true;
    }).length;

    // Utilisations + revenus générés par les coupons du vendeur
    const usage = await db('coupon_usage as cu')
      .join('coupons as cp', 'cu.coupon_id', 'cp.id')
      .where('cp.created_by', vendorId)
      .select(
        db.raw('COUNT(*) as uses'),
        db.raw('COALESCE(SUM(cu.final_total), 0) as revenue')
      )
      .first();

    const totalUses = parseInt(usage?.uses) || 0;
    const revenue = parseFloat(usage?.revenue) || 0;

    // Taux de conversion : commandes avec promo / commandes totales du vendeur
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    let conversionRate = 0;
    if (storeIds.length > 0) {
      const totalOrders = await db('orders as o')
        .join('order_items as oi', 'o.id', 'oi.order_id')
        .join('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .countDistinct('o.id as n')
        .first();
      const n = parseInt(totalOrders?.n) || 0;
      if (n > 0) conversionRate = Math.round((totalUses / n) * 100);
    }

    successResponse(res, {
      active_campaigns: activeCampaigns,
      total_uses: totalUses,
      revenue_from_promos: revenue,
      conversion_rate: conversionRate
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
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const campaign = await db('marketing_campaigns')
      .where({ id, vendor_id: vendorId })
      .first();
    if (!campaign) throw new AppError('Promotion introuvable', 404);

    const { name, type, value, discount, code, description, status, start_date, end_date, usage_limit, min_purchase } = req.body;

    const updates = { updated_at: db.fn.now() };
    if (name !== undefined) updates.name = name.trim();
    if (type !== undefined) updates.type = type;
    if (value !== undefined || discount !== undefined) updates.value = parseFloat(value ?? discount) || 0;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) {
      updates.status = status;
      // "Activer maintenant" : avancer la date de début si elle est encore future
      if (status === 'active' && campaign.start_date && new Date(campaign.start_date) > new Date()) {
        updates.start_date = db.fn.now();
      }
    }
    if (start_date !== undefined) updates.start_date = start_date;
    if (end_date !== undefined) updates.end_date = end_date;
    if (usage_limit !== undefined) updates.usage_limit = usage_limit;
    if (min_purchase !== undefined) updates.min_purchase = parseFloat(min_purchase) || 0;
    if (code !== undefined) {
      const normalizedCode = code ? code.toUpperCase().trim() : null;
      if (normalizedCode && normalizedCode !== campaign.code) {
        const existing = await db('coupons').where('code', normalizedCode).first();
        if (existing) throw new AppError('Ce code promo existe déjà', 400);
      }
      updates.code = normalizedCode;
    }

    await db('marketing_campaigns').where('id', id).update(updates);

    const updated = await db('marketing_campaigns').where('id', id).first();
    const couponId = await syncCampaignCoupon(updated, vendorId);
    if (couponId && !updated.coupon_id) {
      await db('marketing_campaigns').where('id', id).update({ coupon_id: couponId });
      updated.coupon_id = couponId;
    }

    successResponse(res, { campaign: updated }, 'Campaign updated successfully');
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
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const campaign = await db('marketing_campaigns')
      .where({ id, vendor_id: vendorId })
      .first();
    if (!campaign) throw new AppError('Promotion introuvable', 404);

    if (campaign.coupon_id) {
      await db('coupons').where('id', campaign.coupon_id).del();
    }
    await db('marketing_campaigns').where('id', id).del();

    successResponse(res, null, 'Campaign deleted successfully');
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
