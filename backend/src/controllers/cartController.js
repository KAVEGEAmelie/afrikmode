// src/controllers/cartController.js
const db = require('../config/database');
const { paginate } = require('../config/database');
const { getImageUrl } = require('../utils/imageHelper');

/**
 * @route GET /api/cart
 * @desc Récupérer le panier de l'utilisateur connecté
 */
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('🛍️ Récupération panier pour user:', userId);

    const query = `
      SELECT 
        ci.id,
        ci.product_id,
        ci.quantity,
        ci.created_at,
        p.name as product_name,
        p.price as product_price,
        p.images as product_images,
        p.stock_quantity as product_stock,
        (ci.quantity * p.price) as subtotal
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1 AND p.status = 'active'
      ORDER BY ci.created_at DESC
    `;

    const result = await db.query(query, [userId]);
    console.log('📄 Nombre d\'articles retournés:', result.rows.length);
    if (result.rows.length > 0) {
      console.log('📄 Premier article:', {
        name: result.rows[0].product_name,
        price: result.rows[0].product_price,
        quantity: result.rows[0].quantity,
        subtotal: result.rows[0].subtotal
      });
    }
    
    // Normaliser les données pour correspondre au format attendu par le frontend
    const cartItems = result.rows.map(item => {
      // Parser et normaliser les images
      let images = [];
      if (item.product_images) {
        try {
          const parsed = typeof item.product_images === 'string' ? JSON.parse(item.product_images) : item.product_images;
          images = Array.isArray(parsed) ? parsed.map(img => getImageUrl(img)) : [];
        } catch {
          images = [];
        }
      }

      return {
        id: item.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: parseFloat(item.product_price),
        total_price: parseFloat(item.subtotal),
        added_at: item.created_at ? new Date(item.created_at).toISOString() : null,
        product: {
          id: item.product_id,
          name: item.product_name,
          price: parseFloat(item.product_price),
          images: images,
          image_url: images[0] || null,
          stock_quantity: item.product_stock || 0
        }
      };
    });

    // Calculer le total
    const total = cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      data: {
        items: cartItems,
        summary: {
          item_count: itemCount,
          subtotal: total,
          shipping: 0, // À calculer selon l'adresse
          tax: 0, // À calculer selon le pays
          total: total
        }
      }
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération du panier', error: error.message });
  }
};

/**
 * @route POST /api/cart
 * @desc Ajouter un produit au panier
 */
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity = 1, selected_color, selected_size } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'product_id requis' });
    }

    // Vérifier si le produit existe et est disponible
    const productResult = await db.query(
      'SELECT id, name, price, stock_quantity, status FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Produit non trouvé' });
    }

    const product = productResult.rows[0];

    if (product.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Produit non disponible' });
    }

    if (product.stock_quantity < quantity) {
      return res.status(400).json({ success: false, message: `Stock insuffisant (${product.stock_quantity} disponibles)` });
    }

    // Vérifier si le produit est déjà dans le panier
    const existingResult = await db.query(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, product_id]
    );

    console.log('🔍 Vérification panier existant:', {
      userId,
      product_id,
      found: existingResult.rows.length > 0,
      existing: existingResult.rows[0]
    });

    let cartItem;

    if (existingResult.rows.length > 0) {
      // Informer que le produit est déjà dans le panier
      const existing = existingResult.rows[0];
      return res.status(409).json({
        success: false,
        message: '🛒 Ce produit est déjà dans votre panier',
        already_in_cart: true,
        current_quantity: existing.quantity
      });
    }
    
    // Insérer un nouvel article
    // Note: selected_color et selected_size seront ajoutés après l'exécution de la migration
    const result = await db.query(
      `INSERT INTO cart_items (user_id, product_id, quantity, created_at, updated_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) RETURNING id`,
      [userId, product_id, quantity]
    );

    cartItem = { id: result.rows[0].id, quantity };

    res.status(201).json({
      success: true,
      message: 'Produit ajouté au panier',
      data: {
        cart_item_id: cartItem.id,
        product_id,
        quantity: cartItem.quantity,
        product_name: product.name,
        product_price: product.price
      }
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'ajout au panier', error: error.message });
  }
};

/**
 * @route PUT /api/cart/:id
 * @desc Mettre à jour la quantité d'un article du panier
 */
exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantité invalide' });
    }

    // Vérifier que l'article appartient à l'utilisateur
    const cartItemResult = await db.query(
      `SELECT ci.id, ci.product_id, p.stock 
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.id = $1 AND ci.user_id = $2`,
      [id, userId]
    );

    if (cartItemResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Article non trouvé dans le panier' });
    }

    const cartItem = cartItemResult.rows[0];

    if (cartItem.stock < quantity) {
      return res.status(400).json({ success: false, message: `Stock insuffisant (${cartItem.stock} disponibles)` });
    }

    await db.query(
      'UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3',
      [quantity, id, userId]
    );

    res.json({
      success: true,
      message: 'Quantité mise à jour',
      data: { id, quantity }
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour', error: error.message });
  }
};

/**
 * @route DELETE /api/cart/:id
 * @desc Supprimer un article du panier
 */
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const result = await db.query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Article non trouvé' });
    }

    res.json({
      success: true,
      message: 'Article supprimé du panier'
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression', error: error.message });
  }
};

/**
 * @route DELETE /api/cart
 * @desc Vider le panier
 */
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await db.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

    res.json({
      success: true,
      message: 'Panier vidé avec succès'
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, message: 'Erreur lors du vidage du panier', error: error.message });
  }
};
