/**
 * VENDOR VARIANTS CONTROLLER
 * Gestion complète des variantes de produits pour les vendeurs
 */

const db = require('../../config/database');

/**
 * Get all variants for a product
 */
const getProductVariants = async (req, res) => {
  try {
    const { productId } = req.params;
    const vendorId = req.user.id;

    // Vérifier que le produit appartient au vendeur
    const product = await db('products as p')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('p.id', productId)
      .where('s.owner_id', vendorId)
      .whereNull('p.deleted_at')
      .select('p.*')
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Récupérer les variantes
    const variants = await db('product_variants')
      .where('product_id', productId)
      .whereNull('deleted_at')
      .orderBy('position', 'asc')
      .orderBy('created_at', 'desc');

    res.json({
      success: true,
      data: variants
    });
  } catch (error) {
    console.error('Error getting product variants:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des variantes',
      error: error.message
    });
  }
};

/**
 * Get a single variant
 */
const getVariant = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;

    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    res.json({
      success: true,
      data: variant
    });
  } catch (error) {
    console.error('Error getting variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la variante',
      error: error.message
    });
  }
};

/**
 * Create a new variant
 */
const createVariant = async (req, res) => {
  try {
    const { productId } = req.params;
    const vendorId = req.user.id;
    const {
      sku,
      barcode,
      name,
      color,
      color_hex,
      size,
      material,
      pattern,
      custom_attributes,
      price,
      compare_at_price,
      cost_price,
      stock_quantity,
      low_stock_threshold,
      track_inventory,
      allow_backorders,
      weight,
      dimensions,
      shipping_dimensions,
      images,
      primary_image,
      position
    } = req.body;

    // Vérifier que le produit appartient au vendeur
    const product = await db('products as p')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('p.id', productId)
      .where('s.owner_id', vendorId)
      .whereNull('p.deleted_at')
      .select('p.*')
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier que le SKU est unique
    const existingSku = await db('product_variants')
      .where('sku', sku)
      .whereNull('deleted_at')
      .first();

    if (existingSku) {
      return res.status(400).json({
        success: false,
        message: 'Ce SKU existe déjà'
      });
    }

    // Vérifier que la combinaison couleur/taille n'existe pas déjà
    if (color || size) {
      const existingVariant = await db('product_variants')
        .where('product_id', productId)
        .where(function() {
          if (color) this.where('color', color);
          if (size) this.where('size', size);
        })
        .whereNull('deleted_at')
        .first();

      if (existingVariant) {
        return res.status(400).json({
          success: false,
          message: 'Cette combinaison de couleur/taille existe déjà'
        });
      }
    }

    // Créer la variante
    const variant = await db('product_variants')
      .insert({
        product_id: productId,
        sku,
        barcode,
        name,
        color,
        color_hex,
        size,
        material,
        pattern,
        custom_attributes: custom_attributes ? JSON.stringify(custom_attributes) : null,
        price,
        compare_at_price,
        cost_price,
        stock_quantity: stock_quantity || 0,
        reserved_quantity: 0,
        low_stock_threshold: low_stock_threshold || 5,
        track_inventory: track_inventory !== false,
        allow_backorders: allow_backorders || false,
        weight,
        dimensions: dimensions ? JSON.stringify(dimensions) : null,
        shipping_dimensions: shipping_dimensions ? JSON.stringify(shipping_dimensions) : null,
        images: images ? JSON.stringify(images) : null,
        primary_image,
        position: position || 0,
        status: 'active',
        available: true,
        created_by: vendorId
      })
      .returning('*');

    // Créer une notification de stock faible si nécessaire
    if (stock_quantity < (low_stock_threshold || 5)) {
      const notificationService = require('../../services/vendorNotificationService');
      await notificationService.notifyLowStock(vendorId, product.store_id, {
        id: productId,
        name: `${product.name} - ${name}`,
        stock_quantity
      });
    }

    res.status(201).json({
      success: true,
      message: 'Variante créée avec succès',
      data: variant[0]
    });
  } catch (error) {
    console.error('Error creating variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la variante',
      error: error.message
    });
  }
};

/**
 * Update a variant
 */
const updateVariant = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;
    const updateData = req.body;

    // Vérifier que la variante appartient au vendeur
    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*', 'p.store_id', 'p.name as product_name')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    // Si le SKU est modifié, vérifier qu'il est unique
    if (updateData.sku && updateData.sku !== variant.sku) {
      const existingSku = await db('product_variants')
        .where('sku', updateData.sku)
        .whereNot('id', variantId)
        .whereNull('deleted_at')
        .first();

      if (existingSku) {
        return res.status(400).json({
          success: false,
          message: 'Ce SKU existe déjà'
        });
      }
    }

    // Préparer les données de mise à jour
    const fieldsToUpdate = {
      updated_by: vendorId
    };

    const allowedFields = [
      'sku', 'barcode', 'name', 'color', 'color_hex', 'size', 'material', 'pattern',
      'price', 'compare_at_price', 'cost_price', 'stock_quantity', 'low_stock_threshold',
      'track_inventory', 'allow_backorders', 'weight', 'primary_image', 'status', 'available', 'position'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    });

    // Gérer les champs JSON
    const jsonFields = ['custom_attributes', 'dimensions', 'shipping_dimensions', 'images'];
    jsonFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = JSON.stringify(updateData[field]);
      }
    });

    // Mettre à jour
    const updated = await db('product_variants')
      .where('id', variantId)
      .update(fieldsToUpdate)
      .returning('*');

    // Vérifier le stock faible
    if (updateData.stock_quantity !== undefined &&
        updateData.stock_quantity < (updateData.low_stock_threshold || variant.low_stock_threshold)) {
      const notificationService = require('../../services/vendorNotificationService');
      await notificationService.notifyLowStock(vendorId, variant.store_id, {
        id: variant.product_id,
        name: `${variant.product_name} - ${updated[0].name}`,
        stock_quantity: updated[0].stock_quantity
      });
    }

    res.json({
      success: true,
      message: 'Variante mise à jour avec succès',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updating variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la variante',
      error: error.message
    });
  }
};

/**
 * Delete a variant (soft delete)
 */
const deleteVariant = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;

    // Vérifier que la variante appartient au vendeur
    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    // Vérifier qu'il n'y a pas de commandes en cours avec cette variante
    const hasActiveOrders = await db('order_items')
      .innerJoin('orders', 'order_items.order_id', 'orders.id')
      .where('order_items.product_variant_id', variantId)
      .whereIn('orders.status', ['pending', 'confirmed', 'processing', 'shipped'])
      .whereNull('orders.deleted_at')
      .first();

    if (hasActiveOrders) {
      return res.status(400).json({
        success: false,
        message: 'Impossible de supprimer cette variante car elle est liée à des commandes en cours'
      });
    }

    // Soft delete
    await db('product_variants')
      .where('id', variantId)
      .update({
        deleted_at: new Date(),
        deleted_by: vendorId
      });

    res.json({
      success: true,
      message: 'Variante supprimée avec succès'
    });
  } catch (error) {
    console.error('Error deleting variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la variante',
      error: error.message
    });
  }
};

/**
 * Update variant stock
 */
const updateVariantStock = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;
    const { stock_quantity, operation, reason } = req.body;

    // Vérifier que la variante appartient au vendeur
    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*', 'p.store_id', 'p.name as product_name')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    let newStock;
    if (operation === 'set') {
      newStock = stock_quantity;
    } else if (operation === 'add') {
      newStock = variant.stock_quantity + stock_quantity;
    } else if (operation === 'subtract') {
      newStock = Math.max(0, variant.stock_quantity - stock_quantity);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Opération invalide (set, add, subtract)'
      });
    }

    // Mettre à jour le stock
    const updated = await db('product_variants')
      .where('id', variantId)
      .update({
        stock_quantity: newStock,
        status: newStock === 0 ? 'out_of_stock' : 'active',
        updated_by: vendorId
      })
      .returning('*');

    // Enregistrer le mouvement de stock
    await db('stock_movements').insert({
      product_id: variant.product_id,
      variant_id: variantId,
      type: operation === 'add' ? 'in' : 'out',
      quantity: Math.abs(stock_quantity),
      reason: reason || `Ajustement manuel (${operation})`,
      reference_type: 'adjustment',
      performed_by: vendorId
    });

    // Notification stock faible
    if (newStock < variant.low_stock_threshold) {
      const notificationService = require('../../services/vendorNotificationService');
      await notificationService.notifyLowStock(vendorId, variant.store_id, {
        id: variant.product_id,
        name: `${variant.product_name} - ${variant.name}`,
        stock_quantity: newStock
      });
    }

    res.json({
      success: true,
      message: 'Stock mis à jour avec succès',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updating variant stock:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du stock',
      error: error.message
    });
  }
};

/**
 * Upload images for a variant
 */
const uploadVariantImages = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;

    // Vérifier que la variante appartient au vendeur
    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucune image fournie'
      });
    }

    const uploadService = require('../../services/uploadService');
    const imageUrls = [];

    for (const file of req.files) {
      const result = await uploadService.uploadImage(file, 'product-variants');
      imageUrls.push(result.url);
    }

    // Récupérer les images existantes
    const existingImages = variant.images ? JSON.parse(variant.images) : [];
    const allImages = [...existingImages, ...imageUrls];

    // Mettre à jour
    const updated = await db('product_variants')
      .where('id', variantId)
      .update({
        images: JSON.stringify(allImages),
        primary_image: variant.primary_image || imageUrls[0],
        updated_by: vendorId
      })
      .returning('*');

    res.json({
      success: true,
      message: 'Images uploadées avec succès',
      data: {
        variant: updated[0],
        uploaded_images: imageUrls
      }
    });
  } catch (error) {
    console.error('Error uploading variant images:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'upload des images',
      error: error.message
    });
  }
};

/**
 * Get variant analytics
 */
const getVariantAnalytics = async (req, res) => {
  try {
    const { variantId } = req.params;
    const vendorId = req.user.id;

    // Vérifier que la variante appartient au vendeur
    const variant = await db('product_variants as pv')
      .innerJoin('products as p', 'pv.product_id', 'p.id')
      .innerJoin('stores as s', 'p.store_id', 's.id')
      .where('pv.id', variantId)
      .where('s.owner_id', vendorId)
      .whereNull('pv.deleted_at')
      .select('pv.*')
      .first();

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variante non trouvée'
      });
    }

    res.json({
      success: true,
      data: {
        sales_count: variant.sales_count,
        total_revenue: variant.total_revenue,
        views_count: variant.views_count,
        stock_quantity: variant.stock_quantity,
        stock_status: variant.stock_quantity === 0 ? 'out_of_stock' :
                      variant.stock_quantity < variant.low_stock_threshold ? 'low_stock' : 'in_stock'
      }
    });
  } catch (error) {
    console.error('Error getting variant analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des analytics',
      error: error.message
    });
  }
};

module.exports = {
  getProductVariants,
  getVariant,
  createVariant,
  updateVariant,
  deleteVariant,
  updateVariantStock,
  uploadVariantImages,
  getVariantAnalytics
};
