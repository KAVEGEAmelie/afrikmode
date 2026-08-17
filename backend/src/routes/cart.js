const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const db = require('../config/database');

/**
 * @route GET /api/cart
 * @desc Récupérer le panier de l'utilisateur
 * @access Private
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Récupérer le panier de l'utilisateur
    const cartItems = await db('cart_items')
      .select([
        'cart_items.*',
        'products.name as product_name',
        'products.price',
        'products.primary_image as image_url',
        'products.slug'
      ])
      .leftJoin('products', 'cart_items.product_id', 'products.id')
      .where('cart_items.user_id', userId)
      .whereNull('cart_items.deleted_at');

    // Calculer le total
    let total = 0;
    let totalItems = 0;
    
    cartItems.forEach(item => {
      total += item.price * item.quantity;
      totalItems += item.quantity;
    });

    res.json({
      success: true,
      data: {
        items: cartItems,
        total_items: totalItems,
        total_amount: total,
        total: total, // Alias pour compatibilité
        currency: 'FCFA'
      }
    });

  } catch (error) {
    console.error('Erreur récupération panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Récupère les articles du panier avec leurs prix
const getCartWithTotals = async (userId) => {
  const cartItems = await db('cart_items')
    .select([
      'cart_items.*',
      'products.name as product_name',
      'products.price',
      'products.primary_image as image_url',
      'products.slug'
    ])
    .leftJoin('products', 'cart_items.product_id', 'products.id')
    .where('cart_items.user_id', userId)
    .whereNull('cart_items.deleted_at');

  let total = 0;
  let totalItems = 0;
  cartItems.forEach(item => {
    total += item.price * item.quantity;
    totalItems += item.quantity;
  });

  return { cartItems, total, totalItems };
};

/**
 * @route POST /api/cart/coupon
 * @desc Appliquer un code promo au panier
 * @access Private
 */
router.post('/coupon', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { code } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Code promo requis' });
    }

    const { cartItems, total, totalItems } = await getCartWithTotals(userId);
    if (cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Votre panier est vide' });
    }

    const Coupon = require('../models/Coupon');
    const orderData = {
      subtotal: total,
      total: total,
      shipping_cost: 0,
      items: cartItems.map(i => ({ product_id: i.product_id, quantity: i.quantity, price: i.price }))
    };

    const validationResult = await Coupon.validateCoupon(code, userId, orderData, req.user.tenant_id);
    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: validationResult.error,
        errorCode: validationResult.errorCode
      });
    }

    const applicationResult = await Coupon.applyCoupon(
      validationResult.coupon,
      orderData,
      validationResult.applicableItems
    );

    res.json({
      success: true,
      message: 'Code promo appliqué',
      data: {
        items: cartItems,
        total_items: totalItems,
        subtotal: total,
        discount_amount: applicationResult.discountAmount,
        total_amount: Math.max(0, total - applicationResult.discountAmount),
        total: Math.max(0, total - applicationResult.discountAmount),
        coupon_code: validationResult.coupon.code,
        currency: 'FCFA'
      }
    });
  } catch (error) {
    console.error('Erreur application coupon panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'application du code promo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route DELETE /api/cart/coupon
 * @desc Retirer le code promo du panier
 * @access Private
 */
router.delete('/coupon', requireAuth, async (req, res) => {
  try {
    const { cartItems, total, totalItems } = await getCartWithTotals(req.user.id);
    res.json({
      success: true,
      message: 'Code promo retiré',
      data: {
        items: cartItems,
        total_items: totalItems,
        total_amount: total,
        total: total,
        currency: 'FCFA'
      }
    });
  } catch (error) {
    console.error('Erreur retrait coupon panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du retrait du code promo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route POST /api/cart/items
 * @desc Ajouter un produit au panier (alias pour /api/cart)
 * @access Private
 */
router.post('/items', requireAuth, async (req, res) => {
  try {
    const { product_id, productId, quantity = 1, selected_color, selected_size } = req.body;
    const userId = req.user.id;

    // Accepter product_id ou productId
    const finalProductId = product_id || productId;
    
    console.log('🛒 POST /api/cart/items - User:', userId, 'Product:', finalProductId, 'Quantity:', quantity);

    if (!finalProductId) {
      return res.status(400).json({
        success: false,
        message: 'ID du produit requis'
      });
    }

    // Vérifier si le produit existe
    const product = await db('products')
      .where({ id: finalProductId })
      .whereNull('deleted_at')
      .first();

    if (!product) {
      console.log('❌ Produit non trouvé:', finalProductId);
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    console.log('✅ Produit trouvé:', product.name);

    // Utiliser une transaction pour éviter les race conditions
    await db.transaction(async (trx) => {
      // Vérifier si l'article est déjà dans le panier (incluant les items supprimés)
      const existingItem = await trx('cart_items')
        .where({ user_id: userId, product_id: finalProductId })
        .first();

      console.log('🔍 Item existant dans le panier:', existingItem ? 'Oui (ID: ' + existingItem.id + ')' : 'Non');

      if (existingItem) {
        if (existingItem.deleted_at) {
          // L'item était supprimé, on le réactive en mettant à jour
          console.log('♻️ Réactivation d\'un item supprimé');
          await trx('cart_items')
            .where({ id: existingItem.id })
            .update({
              quantity: quantity,
              selected_color,
              selected_size,
              deleted_at: null,
              updated_at: db.fn.now()
            });
        } else {
          // L'item existe déjà, on incrémente la quantité
          console.log('➕ Incrémentation de la quantité:', existingItem.quantity, '+', quantity);
          await trx('cart_items')
            .where({ id: existingItem.id })
            .update({
              quantity: existingItem.quantity + quantity,
              updated_at: db.fn.now()
            });
        }
      } else {
        // Nouvel item, on l'insère
        console.log('🆕 Insertion d\'un nouvel item');
        await trx('cart_items').insert({
          user_id: userId,
          product_id: finalProductId,
          quantity,
          selected_color,
          selected_size,
          created_at: db.fn.now(),
          updated_at: db.fn.now()
        });
      }
    });

    console.log('✅ Produit ajouté au panier avec succès');

    res.json({
      success: true,
      message: 'Produit ajouté au panier'
    });

  } catch (error) {
    console.error('❌ Erreur ajout panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout au panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route PUT /api/cart/items/:itemId
 * @desc Mettre à jour la quantité d'un article du panier (alias)
 * @access Private
 */
router.put('/items/:itemId', requireAuth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantité invalide'
      });
    }

    if (quantity === 0) {
      // Supprimer l'article du panier
      await db('cart_items')
        .where({ id: itemId, user_id: userId })
        .update({ deleted_at: db.fn.now() });
    } else {
      // Mettre à jour la quantité
      await db('cart_items')
        .where({ id: itemId, user_id: userId })
        .update({
          quantity,
          updated_at: db.fn.now()
        });
    }

    res.json({
      success: true,
      message: 'Panier mis à jour'
    });

  } catch (error) {
    console.error('Erreur mise à jour panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route DELETE /api/cart/items/:itemId
 * @desc Supprimer un article du panier (alias)
 * @access Private
 */
router.delete('/items/:itemId', requireAuth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    await db('cart_items')
      .where({ id: itemId, user_id: userId })
      .update({ deleted_at: db.fn.now() });

    res.json({
      success: true,
      message: 'Article supprimé du panier'
    });

  } catch (error) {
    console.error('Erreur suppression panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route POST /api/cart
 * @desc Ajouter un produit au panier
 * @access Private
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    const { product_id, quantity = 1, selected_color, selected_size } = req.body;
    const userId = req.user.id;

    console.log('🛒 POST /api/cart - User:', userId, 'Product:', product_id, 'Quantity:', quantity);

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: 'ID du produit requis'
      });
    }

    // Vérifier si le produit existe
    const product = await db('products')
      .where({ id: product_id })
      .whereNull('deleted_at')
      .first();

    if (!product) {
      console.log('❌ Produit non trouvé:', product_id);
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    console.log('✅ Produit trouvé:', product.name);

    // Utiliser une transaction pour éviter les race conditions
    await db.transaction(async (trx) => {
      // Vérifier si l'article est déjà dans le panier (incluant les items supprimés)
      const existingItem = await trx('cart_items')
        .where({ user_id: userId, product_id })
        .first(); // On retire whereNull('deleted_at') pour vérifier TOUS les items

      console.log('🔍 Item existant dans le panier:', existingItem ? 'Oui (ID: ' + existingItem.id + ')' : 'Non');

      if (existingItem) {
        if (existingItem.deleted_at) {
          // L'item était supprimé, on le réactive en mettant à jour
          console.log('♻️ Réactivation d\'un item supprimé');
          await trx('cart_items')
            .where({ id: existingItem.id })
            .update({
              quantity: quantity,
              selected_color,
              selected_size,
              deleted_at: null,
              updated_at: db.fn.now()
            });
        } else {
          // L'item existe déjà, on incrémente la quantité
          console.log('➕ Incrémentation de la quantité:', existingItem.quantity, '+', quantity);
          await trx('cart_items')
            .where({ id: existingItem.id })
            .update({
              quantity: existingItem.quantity + quantity,
              updated_at: db.fn.now()
            });
        }
      } else {
        // Nouvel item, on l'insère
        console.log('🆕 Insertion d\'un nouvel item');
        await trx('cart_items').insert({
          user_id: userId,
          product_id,
          quantity,
          selected_color,
          selected_size,
          created_at: db.fn.now(),
          updated_at: db.fn.now()
        });
      }
    });

    console.log('✅ Produit ajouté au panier avec succès');

    res.json({
      success: true,
      message: 'Produit ajouté au panier'
    });

  } catch (error) {
    console.error('❌ Erreur ajout panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout au panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route PUT /api/cart/:itemId
 * @desc Mettre à jour la quantité d'un article du panier
 * @access Private
 */
router.put('/:itemId', requireAuth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantité invalide'
      });
    }

    if (quantity === 0) {
      // Supprimer l'article du panier
      await db('cart_items')
        .where({ id: itemId, user_id: userId })
        .update({ deleted_at: db.fn.now() });
    } else {
      // Mettre à jour la quantité
      await db('cart_items')
        .where({ id: itemId, user_id: userId })
        .update({
          quantity,
          updated_at: db.fn.now()
        });
    }

    res.json({
      success: true,
      message: 'Panier mis à jour'
    });

  } catch (error) {
    console.error('Erreur mise à jour panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route DELETE /api/cart/:itemId
 * @desc Supprimer un article du panier
 * @access Private
 */
router.delete('/:itemId', requireAuth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    await db('cart_items')
      .where({ id: itemId, user_id: userId })
      .update({ deleted_at: db.fn.now() });

    res.json({
      success: true,
      message: 'Article supprimé du panier'
    });

  } catch (error) {
    console.error('Erreur suppression panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route DELETE /api/cart
 * @desc Vider le panier
 * @access Private
 */
router.delete('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    await db('cart_items')
      .where({ user_id: userId })
      .update({ deleted_at: db.fn.now() });

    res.json({
      success: true,
      message: 'Panier vidé'
    });

  } catch (error) {
    console.error('Erreur vidage panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du vidage du panier',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
