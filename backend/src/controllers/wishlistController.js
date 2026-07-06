// src/controllers/wishlistController.js
const db = require('../config/database');
const { getImageUrl } = require('../utils/imageHelper');

/**
 * @route GET /api/wishlist
 * @desc Récupérer la liste de souhaits de l'utilisateur
 */
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT 
        w.id,
        w.product_id,
        w.created_at,
        p.id as product_id,
        p.name,
        p.price,
        p.compare_at_price as compare_price,
        p.images,
        p.stock_quantity,
        p.status,
        p.average_rating,
        c.name as category_name
      FROM wishlist_items w
      JOIN products p ON w.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = $1 AND w.deleted_at IS NULL
      ORDER BY w.created_at DESC
    `;

    const result = await db.query(query, [userId]);
    
    // Normaliser les données pour correspondre au format Product attendu par le frontend
    const items = result.rows.map(item => {
      // Parser et normaliser les images
      let images = [];
      if (item.images) {
        try {
          const parsed = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
          images = Array.isArray(parsed) ? parsed.map(img => getImageUrl(img)) : [];
        } catch {
          images = [];
        }
      }

      return {
        id: item.product_id,
        name: item.name,
        price: parseFloat(item.price),
        compare_price: item.compare_price ? parseFloat(item.compare_price) : null,
        images: images,
        image_url: images[0] || null,
        stock_quantity: item.stock_quantity || 0,
        status: item.status,
        average_rating: item.average_rating || 0,
        category: {
          name: item.category_name || 'Sans catégorie'
        },
        added_at: item.created_at
      };
    });

    res.json({
      success: true,
      data: {
        items: items,
        count: items.length
      }
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des favoris', error: error.message });
  }
};

/**
 * @route POST /api/wishlist
 * @desc Ajouter un produit aux favoris
 */
exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'product_id requis' });
    }

    // Vérifier si le produit existe
    const productResult = await db.query(
      'SELECT id, name FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Produit non trouvé' });
    }

    // Vérifier si déjà dans les favoris
    const existingResult = await db.query(
      'SELECT id FROM wishlist_items WHERE user_id = $1 AND product_id = $2 AND deleted_at IS NULL',
      [userId, product_id]
    );

    if (existingResult.rows.length > 0) {
      return res.status(409).json({ 
        success: false, 
        message: '❤️ Ce produit est déjà dans vos favoris',
        already_in_wishlist: true 
      });
    }

    // Ajouter aux favoris
    const result = await db.query(
      'INSERT INTO wishlist_items (user_id, product_id, created_at) VALUES ($1, $2, CURRENT_TIMESTAMP) RETURNING id',
      [userId, product_id]
    );

    res.status(201).json({
      success: true,
      message: 'Produit ajouté aux favoris',
      data: {
        wishlist_id: result.rows[0].id,
        product_id,
        product_name: productResult.rows[0].name
      }
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'ajout aux favoris', error: error.message });
  }
};

/**
 * @route DELETE /api/wishlist/:productId
 * @desc Supprimer un produit des favoris
 */
exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const result = await db.query(
      'UPDATE wishlist_items SET deleted_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND product_id = $2 AND deleted_at IS NULL RETURNING id',
      [userId, productId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Produit non trouvé dans les favoris' });
    }

    res.json({
      success: true,
      message: 'Produit retiré des favoris'
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression', error: error.message });
  }
};

/**
 * @route GET /api/wishlist/check/:productId
 * @desc Vérifier si un produit est dans les favoris
 */
exports.checkInWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const result = await db.query(
      'SELECT id FROM wishlist_items WHERE user_id = $1 AND product_id = $2 AND deleted_at IS NULL',
      [userId, productId]
    );

    res.json({
      success: true,
      in_wishlist: result.rows.length > 0
    });
  } catch (error) {
    console.error('Error checking wishlist:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la vérification', error: error.message });
  }
};

/**
 * @route DELETE /api/wishlist
 * @desc Vider la liste de souhaits
 */
exports.clearWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    await db.query(
      'UPDATE wishlist_items SET deleted_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND deleted_at IS NULL',
      [userId]
    );

    res.json({
      success: true,
      message: 'Liste de favoris vidée'
    });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({ success: false, message: 'Erreur lors du vidage', error: error.message });
  }
};
