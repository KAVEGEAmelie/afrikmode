const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');

const parseRegions = (regions) => {
  if (Array.isArray(regions)) return regions;
  try { return JSON.parse(regions || '[]'); } catch { return []; }
};

// Zone + son tarif principal -> format attendu par le frontend
const formatZone = (zone, rate) => ({
  id: zone.id,
  name: zone.name,
  regions: parseRegions(zone.regions),
  deliveryTime: rate?.estimated_days_min ?? 0,
  cost: rate ? parseFloat(rate.base_price) || 0 : 0,
  freeShippingThreshold: rate?.free_shipping_threshold ? parseFloat(rate.free_shipping_threshold) : 0,
  isActive: zone.is_active !== false
});

/**
 * @desc    Get shipping zones
 * @route   GET /api/vendor/shipping/zones
 * @access  Private/Vendor
 */
exports.getShippingZones = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    const zones = await db('shipping_zones')
      .where('vendor_id', vendorId)
      .select('*')
      .orderBy('created_at', 'desc');

    const formatted = await Promise.all(
      zones.map(async (zone) => {
        const rate = await db('shipping_rates')
          .where('zone_id', zone.id)
          .orderBy('sort_order', 'asc')
          .first();
        return formatZone(zone, rate);
      })
    );

    successResponse(res, { zones: formatted }, 'Shipping zones retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create shipping zone
 * @route   POST /api/vendor/shipping/zones
 * @access  Private/Vendor
 */
exports.createShippingZone = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { name, regions, deliveryTime, cost, freeShippingThreshold, isActive } = req.body;

    if (!name || !Array.isArray(regions) || regions.length === 0) {
      throw new AppError('Le nom et au moins une région sont requis', 400);
    }

    const [zone] = await db('shipping_zones')
      .insert({
        vendor_id: vendorId,
        name,
        regions: JSON.stringify(regions),
        zone_type: 'city',
        is_active: isActive !== undefined ? isActive : true
      })
      .returning('*');

    const [rate] = await db('shipping_rates')
      .insert({
        zone_id: zone.id,
        name: 'Tarif standard',
        base_price: cost || 0,
        free_shipping_threshold: freeShippingThreshold || null,
        estimated_days_min: deliveryTime || 1,
        estimated_days_max: deliveryTime || 1
      })
      .returning('*');

    successResponse(res, { zone: formatZone(zone, rate) }, 'Shipping zone created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update shipping zone
 * @route   PUT /api/vendor/shipping/zones/:id
 * @access  Private/Vendor
 */
exports.updateShippingZone = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;
    const { name, regions, deliveryTime, cost, freeShippingThreshold, isActive } = req.body;

    const zone = await db('shipping_zones')
      .where('id', id)
      .where('vendor_id', vendorId)
      .first();

    if (!zone) throw new AppError('Shipping zone not found', 404);

    const zoneUpdate = { updated_at: db.fn.now() };
    if (name !== undefined) zoneUpdate.name = name;
    if (regions !== undefined) zoneUpdate.regions = JSON.stringify(regions);
    if (isActive !== undefined) zoneUpdate.is_active = isActive;
    await db('shipping_zones').where('id', id).update(zoneUpdate);

    if (deliveryTime !== undefined || cost !== undefined || freeShippingThreshold !== undefined) {
      const existingRate = await db('shipping_rates')
        .where('zone_id', id)
        .orderBy('sort_order', 'asc')
        .first();

      const rateData = {};
      if (cost !== undefined) rateData.base_price = cost || 0;
      if (freeShippingThreshold !== undefined) rateData.free_shipping_threshold = freeShippingThreshold || null;
      if (deliveryTime !== undefined) {
        rateData.estimated_days_min = deliveryTime || 1;
        rateData.estimated_days_max = deliveryTime || 1;
      }

      if (existingRate) {
        await db('shipping_rates').where('id', existingRate.id).update({ ...rateData, updated_at: db.fn.now() });
      } else {
        await db('shipping_rates').insert({ zone_id: id, name: 'Tarif standard', ...rateData });
      }
    }

    const updated = await db('shipping_zones').where('id', id).first();
    const rate = await db('shipping_rates').where('zone_id', id).orderBy('sort_order', 'asc').first();
    successResponse(res, { zone: formatZone(updated, rate) }, 'Shipping zone updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete shipping zone
 * @route   DELETE /api/vendor/shipping/zones/:id
 * @access  Private/Vendor
 */
exports.deleteShippingZone = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const zone = await db('shipping_zones')
      .where('id', id)
      .where('vendor_id', vendorId)
      .first();

    if (!zone) throw new AppError('Shipping zone not found', 404);

    await db.transaction(async (trx) => {
      // Delete associated rates
      await trx('shipping_rates').where('zone_id', id).delete();
      // Delete zone
      await trx('shipping_zones').where('id', id).delete();
    });

    successResponse(res, null, 'Shipping zone deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get shipping rates
 * @route   GET /api/vendor/shipping/rates
 * @access  Private/Vendor
 */
exports.getShippingRates = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { zone_id } = req.query;

    let query = db('shipping_rates as sr')
      .join('shipping_zones as sz', 'sr.zone_id', 'sz.id')
      .where('sz.vendor_id', vendorId)
      .select('sr.*', 'sz.name as zone_name');

    if (zone_id) query = query.where('sr.zone_id', zone_id);

    const rates = await query.orderBy('sr.min_weight', 'asc');

    successResponse(res, { rates }, 'Shipping rates retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create shipping rate
 * @route   POST /api/vendor/shipping/rates
 * @access  Private/Vendor
 */
exports.createShippingRate = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { zone_id, name, min_weight, max_weight, cost, estimated_days } = req.body;

    // Verify zone belongs to vendor
    const zone = await db('shipping_zones')
      .where('id', zone_id)
      .where('vendor_id', vendorId)
      .first();

    if (!zone) throw new AppError('Shipping zone not found', 404);

    const [rateId] = await db('shipping_rates').insert({
      zone_id,
      name,
      min_weight,
      max_weight,
      cost,
      estimated_days,
      created_at: db.fn.now()
    });

    const rate = await db('shipping_rates').where('id', rateId).first();
    successResponse(res, { rate }, 'Shipping rate created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update shipping rate
 * @route   PUT /api/vendor/shipping/rates/:id
 * @access  Private/Vendor
 */
exports.updateShippingRate = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    // Verify rate belongs to vendor's zone
    const rate = await db('shipping_rates as sr')
      .join('shipping_zones as sz', 'sr.zone_id', 'sz.id')
      .where('sr.id', id)
      .where('sz.vendor_id', vendorId)
      .first('sr.*');

    if (!rate) throw new AppError('Shipping rate not found', 404);

    await db('shipping_rates')
      .where('id', id)
      .update({ ...req.body, updated_at: db.fn.now() });

    const updated = await db('shipping_rates').where('id', id).first();
    successResponse(res, { rate: updated }, 'Shipping rate updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete shipping rate
 * @route   DELETE /api/vendor/shipping/rates/:id
 * @access  Private/Vendor
 */
exports.deleteShippingRate = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    // Verify rate belongs to vendor's zone
    const rate = await db('shipping_rates as sr')
      .join('shipping_zones as sz', 'sr.zone_id', 'sz.id')
      .where('sr.id', id)
      .where('sz.vendor_id', vendorId)
      .first('sr.*');

    if (!rate) throw new AppError('Shipping rate not found', 404);

    await db('shipping_rates').where('id', id).delete();
    successResponse(res, null, 'Shipping rate deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get carriers (saved by the vendor)
 * @route   GET /api/vendor/shipping/carriers
 * @access  Private/Vendor
 */
exports.getCarriers = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const carriers = await db('vendor_carriers')
      .where('user_id', userId)
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc')
      .select('*');

    successResponse(res, { carriers }, 'Carriers retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create carrier / personal deliverer
 * @route   POST /api/vendor/shipping/carriers
 * @access  Private/Vendor
 */
exports.createCarrier = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, type, phone, whatsapp, email, address, tracking_url, notes, is_active } = req.body;

    if (!name || !name.trim()) {
      throw new AppError('Le nom du transporteur est obligatoire', 400);
    }
    if (type === 'personal' && !phone && !whatsapp) {
      throw new AppError('Un livreur personnel doit avoir au moins un numéro de téléphone ou WhatsApp', 400);
    }

    const [carrier] = await db('vendor_carriers')
      .insert({
        user_id: userId,
        name: name.trim(),
        type: type === 'personal' ? 'personal' : 'company',
        phone: phone || null,
        whatsapp: whatsapp || null,
        email: email || null,
        address: address || null,
        tracking_url: tracking_url || null,
        notes: notes || null,
        is_active: is_active !== false
      })
      .returning('*');

    successResponse(res, { carrier }, 'Transporteur créé avec succès', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update carrier
 * @route   PUT /api/vendor/shipping/carriers/:id
 * @access  Private/Vendor
 */
exports.updateCarrier = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { name, type, phone, whatsapp, email, address, tracking_url, notes, is_active } = req.body;

    const existing = await db('vendor_carriers')
      .where({ id, user_id: userId })
      .whereNull('deleted_at')
      .first();

    if (!existing) {
      throw new AppError('Transporteur introuvable', 404);
    }

    const updateData = { updated_at: db.fn.now() };
    if (name !== undefined) updateData.name = name.trim();
    if (type !== undefined) updateData.type = type === 'personal' ? 'personal' : 'company';
    if (phone !== undefined) updateData.phone = phone || null;
    if (whatsapp !== undefined) updateData.whatsapp = whatsapp || null;
    if (email !== undefined) updateData.email = email || null;
    if (address !== undefined) updateData.address = address || null;
    if (tracking_url !== undefined) updateData.tracking_url = tracking_url || null;
    if (notes !== undefined) updateData.notes = notes || null;
    if (is_active !== undefined) updateData.is_active = !!is_active;

    const [carrier] = await db('vendor_carriers')
      .where({ id, user_id: userId })
      .update(updateData)
      .returning('*');

    successResponse(res, { carrier }, 'Transporteur mis à jour');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete carrier (soft delete)
 * @route   DELETE /api/vendor/shipping/carriers/:id
 * @access  Private/Vendor
 */
exports.deleteCarrier = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const existing = await db('vendor_carriers')
      .where({ id, user_id: userId })
      .whereNull('deleted_at')
      .first();

    if (!existing) {
      throw new AppError('Transporteur introuvable', 404);
    }

    await db('vendor_carriers')
      .where({ id, user_id: userId })
      .update({ deleted_at: db.fn.now() });

    successResponse(res, null, 'Transporteur supprimé');
  } catch (error) {
    next(error);
  }
};
