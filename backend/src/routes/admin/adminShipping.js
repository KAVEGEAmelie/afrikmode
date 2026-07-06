const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { commonErrors } = require('../../middleware/errorHandler');

/**
 * @route GET /api/admin/shipping/zones
 * @desc Récupérer toutes les zones de livraison
 * @access Private (Admin)
 */
router.get('/zones',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const zones = await db('shipping_zones')
      .whereNull('deleted_at')
      .orderBy('name', 'asc');

    res.json({
      success: true,
      data: zones
    });
  })
);

/**
 * @route POST /api/admin/shipping/zones
 * @desc Créer une nouvelle zone de livraison
 * @access Private (Admin)
 */
router.post('/zones',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { name, description, country_code, zone_type, is_active = true } = req.body;

    if (!name || !country_code) {
      throw commonErrors.validation({
        name: !name ? 'Le nom est requis' : undefined,
        country_code: !country_code ? 'Le code pays est requis' : undefined
      });
    }

    const [zoneId] = await db('shipping_zones').insert({
      name,
      description,
      country_code,
      zone_type: zone_type || 'country',
      is_active,
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    }).returning('id');

    const newZone = await db('shipping_zones').where({ id: zoneId }).first();

    res.status(201).json({
      success: true,
      message: 'Zone de livraison créée avec succès',
      data: newZone
    });
  })
);

/**
 * @route PUT /api/admin/shipping/zones/:id
 * @desc Mettre à jour une zone de livraison
 * @access Private (Admin)
 */
router.put('/zones/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, country_code, zone_type, is_active } = req.body;

    const zone = await db('shipping_zones').where({ id }).whereNull('deleted_at').first();
    if (!zone) {
      throw commonErrors.notFound('Zone de livraison');
    }

    const updateData = { updated_at: db.fn.now() };
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (country_code) updateData.country_code = country_code;
    if (zone_type) updateData.zone_type = zone_type;
    if (is_active !== undefined) updateData.is_active = is_active;

    await db('shipping_zones').where({ id }).update(updateData);
    const updatedZone = await db('shipping_zones').where({ id }).first();

    res.json({
      success: true,
      message: 'Zone de livraison mise à jour avec succès',
      data: updatedZone
    });
  })
);

/**
 * @route DELETE /api/admin/shipping/zones/:id
 * @desc Supprimer une zone de livraison
 * @access Private (Admin)
 */
router.delete('/zones/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const zone = await db('shipping_zones').where({ id }).whereNull('deleted_at').first();
    if (!zone) {
      throw commonErrors.notFound('Zone de livraison');
    }

    await db('shipping_zones').where({ id }).update({
      deleted_at: db.fn.now(),
      updated_at: db.fn.now()
    });

    res.json({
      success: true,
      message: 'Zone de livraison supprimée avec succès'
    });
  })
);

/**
 * @route GET /api/admin/shipping/zones/:id/rates
 * @desc Récupérer les tarifs d'une zone
 * @access Private (Admin)
 */
router.get('/zones/:id/rates',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const rates = await db('shipping_rates')
      .where({ zone_id: id })
      .whereNull('deleted_at')
      .orderBy('min_weight', 'asc');

    res.json({
      success: true,
      data: rates
    });
  })
);

/**
 * @route POST /api/admin/shipping/zones/:id/rates
 * @desc Créer un tarif de livraison
 * @access Private (Admin)
 */
router.post('/zones/:id/rates',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, min_weight, max_weight, price, estimated_days, is_active = true } = req.body;

    if (!name || price === undefined) {
      throw commonErrors.validation({
        name: !name ? 'Le nom est requis' : undefined,
        price: price === undefined ? 'Le prix est requis' : undefined
      });
    }

    // Vérifier que la zone existe
    const zone = await db('shipping_zones').where({ id }).whereNull('deleted_at').first();
    if (!zone) {
      throw commonErrors.notFound('Zone de livraison');
    }

    const [rateId] = await db('shipping_rates').insert({
      zone_id: id,
      name,
      min_weight: min_weight || 0,
      max_weight: max_weight || null,
      price,
      estimated_days: estimated_days || null,
      is_active,
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    }).returning('id');

    const newRate = await db('shipping_rates').where({ id: rateId }).first();

    res.status(201).json({
      success: true,
      message: 'Tarif de livraison créé avec succès',
      data: newRate
    });
  })
);

/**
 * @route PUT /api/admin/shipping/rates/:id
 * @desc Mettre à jour un tarif de livraison
 * @access Private (Admin)
 */
router.put('/rates/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, min_weight, max_weight, price, estimated_days, is_active } = req.body;

    const rate = await db('shipping_rates').where({ id }).whereNull('deleted_at').first();
    if (!rate) {
      throw commonErrors.notFound('Tarif de livraison');
    }

    const updateData = { updated_at: db.fn.now() };
    if (name) updateData.name = name;
    if (min_weight !== undefined) updateData.min_weight = min_weight;
    if (max_weight !== undefined) updateData.max_weight = max_weight;
    if (price !== undefined) updateData.price = price;
    if (estimated_days !== undefined) updateData.estimated_days = estimated_days;
    if (is_active !== undefined) updateData.is_active = is_active;

    await db('shipping_rates').where({ id }).update(updateData);
    const updatedRate = await db('shipping_rates').where({ id }).first();

    res.json({
      success: true,
      message: 'Tarif de livraison mis à jour avec succès',
      data: updatedRate
    });
  })
);

/**
 * @route DELETE /api/admin/shipping/rates/:id
 * @desc Supprimer un tarif de livraison
 * @access Private (Admin)
 */
router.delete('/rates/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const rate = await db('shipping_rates').where({ id }).whereNull('deleted_at').first();
    if (!rate) {
      throw commonErrors.notFound('Tarif de livraison');
    }

    await db('shipping_rates').where({ id }).update({
      deleted_at: db.fn.now(),
      updated_at: db.fn.now()
    });

    res.json({
      success: true,
      message: 'Tarif de livraison supprimé avec succès'
    });
  })
);

module.exports = router;

