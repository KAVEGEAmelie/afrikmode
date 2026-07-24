const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler, commonErrors } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { cache, CACHE_KEYS } = require('../../config/redis');
const { getImageUrl } = require('../../utils/imageHelper');

/**
 * @route GET /api/admin/products
 * @desc Récupérer tous les produits avec filtres et pagination (admin)
 * @access Private (Admin)
 */
router.get('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 20,
      category,
      status,
      search,
      priceMin,
      priceMax,
      store,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    // Construire la requête de base
    let query = db('products')
      .select([
        'products.id',
        'products.name',
        'products.slug',
        'products.short_description as description',
        'products.price',
        'products.compare_at_price as originalPrice',
        'products.primary_image',
        'products.images',
        'products.stock_quantity as stock',
        'products.status',
        'products.average_rating as rating',
        'products.reviews_count',
        'products.sales_count as sales',
        'products.views_count as views',
        'products.created_at',
        'products.updated_at',
        'stores.id as store_id',
        'stores.name as store_name',
        'categories.id as category_id',
        'categories.name as category_name',
        'categories.slug as category_slug'
      ])
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .whereNull('products.deleted_at')
      .whereNull('stores.deleted_at');

    // Filtres
    if (status && status !== 'all') {
      query = query.where('products.status', status);
    }

    if (category) {
      query = query.where('categories.slug', category);
    }

    if (store) {
      query = query.where('stores.id', store);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      query = query.where(function() {
        this.whereILike('products.name', searchTerm)
          .orWhereILike('products.short_description', searchTerm)
          .orWhereILike('products.description', searchTerm);
      });
    }

    if (priceMin) {
      query = query.where('products.price', '>=', parseFloat(priceMin));
    }

    if (priceMax) {
      query = query.where('products.price', '<=', parseFloat(priceMax));
    }

    // Tri
    const validSortFields = ['name', 'price', 'created_at', 'updated_at', 'sales_count', 'stock_quantity', 'average_rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    if (sortField === 'sales_count') {
      query = query.orderBy('products.sales_count', order);
    } else if (sortField === 'stock_quantity') {
      query = query.orderBy('products.stock_quantity', order);
    } else if (sortField === 'average_rating') {
      query = query.orderBy('products.average_rating', order);
    } else {
      query = query.orderBy(`products.${sortField}`, order);
    }

    // Compter le total AVANT pagination
    const totalQuery = db('products')
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .whereNull('products.deleted_at')
      .whereNull('stores.deleted_at');

    // Appliquer les mêmes filtres au count
    if (status && status !== 'all') {
      totalQuery.where('products.status', status);
    }
    if (category) {
      totalQuery.where('categories.slug', category);
    }
    if (store) {
      totalQuery.where('stores.id', store);
    }
    if (search) {
      const searchTerm = `%${search}%`;
      totalQuery.where(function() {
        this.whereILike('products.name', searchTerm)
          .orWhereILike('products.short_description', searchTerm)
          .orWhereILike('products.description', searchTerm);
      });
    }
    if (priceMin) {
      totalQuery.where('products.price', '>=', parseFloat(priceMin));
    }
    if (priceMax) {
      totalQuery.where('products.price', '<=', parseFloat(priceMax));
    }

    const totalResult = await totalQuery.count('products.id as count').first();
    const total = parseInt(totalResult.count) || 0;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const products = await query.limit(parseInt(limit)).offset(offset);

    // Formater les données pour le frontend
    const formattedProducts = products.map(product => {
      // Parser les images (peuvent être JSON ou string)
      let images = [];
      if (product.images) {
        try {
          images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
        } catch (e) {
          images = [product.images];
        }
      }
      if (product.primary_image) {
        images = [product.primary_image, ...images.filter(img => img !== product.primary_image)];
      }

      // Normaliser les chemins relatifs en URLs complètes
      images = images
        .filter(img => typeof img === 'string' && img.trim())
        .map(img => getImageUrl(img));

      // Parser les tags (peuvent être dans description ou autres champs)
      const tags = [];
      if (product.description) {
        const tagMatches = product.description.match(/#\w+/g);
        if (tagMatches) {
          tags.push(...tagMatches.map(tag => tag.replace('#', '')));
        }
      }

      return {
        id: product.id,
        name: product.name,
        description: product.description || '',
        price: parseFloat(product.price) || 0,
        originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : undefined,
        category: product.category_slug || product.category_name || '',
        store: product.store_name || '',
        status: product.status || 'draft',
        stock: parseInt(product.stock) || 0,
        images: images,
        tags: tags,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
        views: parseInt(product.views) || 0,
        sales: parseInt(product.sales) || 0,
        rating: parseFloat(product.rating) || 0
      };
    });

    const totalPages = parseInt(limit) > 0 ? Math.ceil(total / parseInt(limit)) : 1;

    res.json({
      success: true,
      data: formattedProducts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        totalPages: totalPages
      }
    });
  })
);

/**
 * @route GET /api/admin/products/out-of-stock
 * @desc Récupérer les produits en rupture de stock
 * @access Private (Admin)
 */
router.get('/out-of-stock',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 50
    } = req.query;

    const products = await db('products')
      .select([
        'products.id',
        'products.name',
        'products.slug',
        'products.price',
        'products.primary_image',
        'products.stock_quantity as stock',
        'products.status',
        'products.created_at',
        'stores.name as store_name',
        'categories.name as category_name'
      ])
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.stock_quantity', '<=', 0)
      .whereNull('products.deleted_at')
      .whereNull('stores.deleted_at')
      .orderBy('products.created_at', 'desc')
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit));

    const totalResult = await db('products')
      .where('products.stock_quantity', '<=', 0)
      .whereNull('products.deleted_at')
      .count('id as count')
      .first();

    const total = parseInt(totalResult.count) || 0;

    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  })
);

/**
 * @route GET /api/admin/products/pending
 * @desc Récupérer les produits en attente de modération
 * @access Private (Admin)
 */
router.get('/pending',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 50
    } = req.query;

    const products = await db('products')
      .select([
        'products.id',
        'products.name',
        'products.slug',
        'products.price',
        'products.primary_image',
        'products.status',
        'products.created_at',
        'stores.name as store_name',
        'stores.id as store_id',
        'categories.name as category_name'
      ])
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.status', 'pending')
      .whereNull('products.deleted_at')
      .whereNull('stores.deleted_at')
      .orderBy('products.created_at', 'desc')
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit));

    const totalResult = await db('products')
      .where('products.status', 'pending')
      .whereNull('products.deleted_at')
      .count('id as count')
      .first();

    const total = parseInt(totalResult.count) || 0;

    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  })
);

/**
 * @route PATCH /api/admin/products/:id/status
 * @desc Modifier le statut d'un produit
 * @access Private (Admin)
 */
router.patch('/:id/status',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'inactive', 'draft', 'pending', 'out_of_stock'].includes(status)) {
      throw commonErrors.badRequest('Statut invalide');
    }

    const product = await db('products')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!product) {
      throw commonErrors.notFound('Produit');
    }

    await db('products')
      .where({ id })
      .update({
        status: status,
        updated_at: db.raw('NOW()')
      });

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.PRODUCTS}*`);

    res.json({
      success: true,
      message: 'Statut du produit mis à jour',
      data: { id, status }
    });
  })
);

/**
 * @route POST /api/admin/products
 * @desc Créer un nouveau produit (admin)
 * @access Private (Admin)
 */
router.post('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { store_id, ...productData } = req.body;

    // Validation: store_id est requis pour l'admin
    if (!store_id) {
      throw commonErrors.badRequest('store_id est requis pour créer un produit');
    }

    // Vérifier que la boutique existe
    const store = await db('stores')
      .where({ id: store_id })
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw commonErrors.notFound('Boutique');
    }

    // Récupérer le vendor_id depuis la boutique
    const vendorId = store.owner_id;

    // Générer un slug à partir du nom
    const generateSlug = (name) => {
      if (!name) return '';
      return name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    };

    // Préparer les données du produit
    const insertData = {
      vendor_id: vendorId,
      store_id: store_id,
      name: productData.name,
      slug: productData.slug || generateSlug(productData.name),
      description: productData.description,
      short_description: productData.shortDescription || productData.short_description,
      sku: productData.sku,
      price: parseFloat(productData.price) || 0,
      compare_at_price: productData.compareAtPrice || productData.compare_at_price ? parseFloat(productData.compareAtPrice || productData.compare_at_price) : null,
      cost_price: productData.costPrice || productData.cost_price ? parseFloat(productData.costPrice || productData.cost_price) : null,
      category_id: productData.category || productData.category_id,
      fabric_type: productData.fabricType || productData.fabric_type,
      fabric_origin: productData.fabricOrigin || productData.fabric_origin,
      cultural_significance: productData.culturalSignificance || productData.cultural_significance ? JSON.stringify(productData.culturalSignificance || productData.cultural_significance) : null,
      care_instructions: productData.careInstructions || productData.care_instructions,
      dimensions: productData.dimensions ? JSON.stringify(productData.dimensions) : null,
      weight: productData.weight ? parseFloat(productData.weight) : null,
      colors_available: productData.colorsAvailable || productData.colors_available ? JSON.stringify(productData.colorsAvailable || productData.colors_available) : null,
      sizes_available: productData.sizesAvailable || productData.sizes_available ? JSON.stringify(productData.sizesAvailable || productData.sizes_available) : null,
      materials: productData.materials ? JSON.stringify(productData.materials) : null,
      stock_quantity: parseInt(productData.stockQuantity || productData.stock_quantity) || 0,
      low_stock_threshold: parseInt(productData.lowStockThreshold || productData.low_stock_threshold) || 5,
      track_inventory: productData.trackInventory !== false,
      allow_backorders: productData.allowBackorders || false,
      status: productData.status || 'draft',
      featured: productData.featured || false,
      customizable: productData.customizable || false,
      images: productData.images ? JSON.stringify(productData.images) : null,
      primary_image: productData.primaryImage || productData.primary_image,
      meta_title: productData.metaTitle || productData.meta_title,
      meta_description: productData.metaDescription || productData.meta_description,
      meta_keywords: productData.metaKeywords || productData.meta_keywords ? JSON.stringify(productData.metaKeywords || productData.meta_keywords) : null,
      artisan_name: productData.artisanName || productData.artisan_name,
      artisan_story: productData.artisanStory || productData.artisan_story,
      artisan_location: productData.artisanLocation || productData.artisan_location,
      seasons: productData.season ? JSON.stringify([productData.season]) : null,
      occasions: productData.occasion ? JSON.stringify([productData.occasion]) : null,
      tags: productData.tags ? JSON.stringify(productData.tags) : null,
      created_at: db.raw('NOW()'),
      updated_at: db.raw('NOW()')
    };

    // Insérer le produit
    const [productId] = await db('products').insert(insertData).returning('id');

    // Récupérer le produit créé
    const newProduct = await db('products')
      .select([
        'products.*',
        'stores.name as store_name',
        'categories.name as category_name'
      ])
      .leftJoin('stores', 'products.store_id', 'stores.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.id', productId)
      .first();

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.PRODUCTS}*`);

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: newProduct
    });
  })
);

/**
 * @route DELETE /api/admin/products/:id
 * @desc Supprimer un produit (soft delete)
 * @access Private (Admin)
 */
router.delete('/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await db('products')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!product) {
      throw commonErrors.notFound('Produit');
    }

    await db('products')
      .where({ id })
      .update({
        deleted_at: db.raw('NOW()'),
        updated_at: db.raw('NOW()')
      });

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.PRODUCTS}*`);

    res.json({
      success: true,
      message: 'Produit supprimé'
    });
  })
);

module.exports = router;

