const db = require('../config/database');
const { cache, CACHE_KEYS } = require('../config/redis');
const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const uploadService = require('../services/uploadService');
const NotificationHelpers = require('../services/notificationHelpers');
const { getImageUrl } = require('../utils/imageHelper');

/**
 * Récupérer tous les produits avec filtres et pagination
 * GET /api/products
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    category,
    store,
    search,
    minPrice,
    maxPrice,
    fabric,
    size,
    color,
    sortBy = 'created_at',
    sortOrder = 'desc',
    featured
  } = req.query;

  // SÉCURITÉ: Les clients publics ne peuvent voir QUE les produits actifs
  // Ignorer le paramètre status fourni par l'utilisateur
  const status = 'active';

  // Construire la requête de base
  let query = db('products')
    .select([
      'products.id',
      'products.name',
      'products.slug',
      'products.short_description',
      'products.price',
      'products.compare_at_price',
      'products.currency',
      'products.primary_image',
      'products.images',
      'products.fabric_type',
      'products.colors_available',
      'products.sizes_available',
      'products.stock_quantity',
      'products.featured',
      'products.average_rating',
      'products.reviews_count',
      'products.sales_count',
      'products.created_at',
      'stores.name as store_name',
      'stores.slug as store_slug',
      'stores.logo_url as store_logo',
      'categories.name as category_name',
      'categories.slug as category_slug'
    ])
    .leftJoin('stores', 'products.store_id', 'stores.id')
    .leftJoin('categories', 'products.category_id', 'categories.id')
    .where('products.status', status)
    .whereNull('products.deleted_at')
    .whereNull('stores.deleted_at');

  // Appliquer les filtres
  if (category) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(category);
    const whereClause = isUuid ? { id: category } : { slug: category };

    const requestedCategory = await db('categories')
      .select(['id', 'path'])
      .where(whereClause)
      .whereNull('deleted_at')
      .first();

    if (requestedCategory) {
      // Le `path` est un chemin matérialisé numérique (ex: "2" pour le parent,
      // "2.1" pour l'enfant). On inclut la catégorie elle-même ET ses descendants.
      const descendantCategoryIds = await db('categories')
        .pluck('id')
        .where(function () {
          this.where('path', requestedCategory.path)
            .orWhere('path', 'like', `${requestedCategory.path}.%`);
        })
        .whereNull('deleted_at');

      const categoryIds = descendantCategoryIds.length > 0
        ? descendantCategoryIds
        : [requestedCategory.id];

      query = query.whereIn('products.category_id', categoryIds);
    } else {
      // Fallback défensif pour les anciens slugs/IDs non trouvés
      query = query.where('categories.slug', category);
    }
  }

  if (store) {
    query = query.where('stores.slug', store);
  }

  if (search) {
    query = query.where(function() {
      this.whereILike('products.name', `%${search}%`)
        .orWhereILike('products.description', `%${search}%`)
        .orWhereILike('products.fabric_type', `%${search}%`);
    });
  }

  if (minPrice) {
    query = query.where('products.price', '>=', minPrice);
  }

  if (maxPrice) {
    query = query.where('products.price', '<=', maxPrice);
  }

  if (fabric) {
    query = query.whereILike('products.fabric_type', `%${fabric}%`);
  }

  if (size) {
    query = query.whereRaw('products.sizes_available::text ILIKE ?', [`%${size}%`]);
  }

  if (color) {
    query = query.whereRaw('products.colors_available::text ILIKE ?', [`%${color}%`]);
  }

  if (featured === 'true') {
    query = query.where('products.featured', true);
  }

  // Conserver une requête filtrée de base pour calculer un total cohérent avec les filtres appliqués
  const filteredQuery = query.clone();

  // Tri
  const validSortFields = ['name', 'price', 'created_at', 'average_rating', 'sales_count'];
  const sortField = validSortFields.includes(sortBy) ? `products.${sortBy}` : 'products.created_at';
  const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
  
  query = query.orderBy(sortField, order);

  // Pagination
  const offset = (page - 1) * limit;
  
  // Compter le total avec les mêmes filtres que la liste paginée
  const totalQuery = filteredQuery
    .clone()
    .clearSelect()
    .clearOrder()
    .count('products.id as total')
    .first();
  
  const dataQuery = query.clone().limit(limit).offset(offset);
  
  const [totalResult, products] = await Promise.all([
    totalQuery,
    dataQuery
  ]);
  
  const result = {
    data: products,
    pagination: {
      page,
      limit,
      total: parseInt(totalResult.total),
      pages: Math.ceil(totalResult.total / limit)
    }
  };

  // Formater les résultats
  const formattedProducts = result.data.map(product => {
    // Parser les images si c'est une chaîne JSON
    let imagesArray = [];
    if (product.images) {
      if (typeof product.images === 'string') {
        try {
          imagesArray = JSON.parse(product.images);
        } catch {
          imagesArray = [product.images];
        }
      } else if (Array.isArray(product.images)) {
        imagesArray = product.images;
      }
    }
    
    // Si pas d'images dans le tableau mais primary_image existe, l'ajouter
    if (imagesArray.length === 0 && product.primary_image) {
      imagesArray = [product.primary_image];
    }
    
    // Construire les URLs complètes pour toutes les images
    const normalizedImages = imagesArray.map(img => {
      if (typeof img === 'string') {
        return getImageUrl(img);
      } else if (img && typeof img === 'object') {
        // Si c'est un objet avec une propriété url/path
        const imagePath = img.url || img.path || img.image_url || img.src || '';
        return getImageUrl(imagePath);
      }
      return null;
    }).filter(img => img !== null);
    
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      shortDescription: product.short_description,
      price: parseFloat(product.price),
      compareAtPrice: product.compare_at_price ? parseFloat(product.compare_at_price) : null,
      currency: product.currency,
      primaryImage: getImageUrl(product.primary_image),
      images: normalizedImages,
      fabricType: product.fabric_type,
      colorsAvailable: (() => {
        if (!product.colors_available) return [];
        if (typeof product.colors_available === 'string') {
          try {
            return JSON.parse(product.colors_available);
          } catch {
            return [];
          }
        }
        return Array.isArray(product.colors_available) ? product.colors_available : [];
      })(),
      sizesAvailable: (() => {
        if (!product.sizes_available) return [];
        if (typeof product.sizes_available === 'string') {
          try {
            return JSON.parse(product.sizes_available);
          } catch {
            return [];
          }
        }
        return Array.isArray(product.sizes_available) ? product.sizes_available : [];
      })(),
      stockQuantity: product.stock_quantity,
      featured: product.featured,
      averageRating: product.average_rating ? parseFloat(product.average_rating) : 0,
      reviewsCount: product.reviews_count || 0,
      salesCount: product.sales_count || 0,
      createdAt: product.created_at ? new Date(product.created_at).toISOString() : null,
      store: {
        name: product.store_name,
        slug: product.store_slug,
        logo: product.store_logo
      },
      category: {
        name: product.category_name,
        slug: product.category_slug
      }
    };
  });

  res.json({
    success: true,
    data: formattedProducts,
    pagination: result.pagination
  });
});

/**
 * Récupérer un produit par ID ou slug
 * GET /api/products/:id
 */
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Vérifier le cache d'abord
  const cacheKey = `${CACHE_KEYS.PRODUCTS}:${id}`;
  const cachedProduct = await cache.get(cacheKey);
  
  if (cachedProduct) {
    return res.json({
      success: true,
      data: cachedProduct
    });
  }

  // Construire la requête
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
  const whereClause = isUuid ? { 'products.id': id } : { 'products.slug': id };

  const product = await db('products')
    .select([
      'products.*',
      'stores.id as store_id',
      'stores.name as store_name',
      'stores.slug as store_slug',
      'stores.logo_url as store_logo',
      'stores.description as store_description',
      'stores.country as store_country',
      'stores.city as store_city',
      'stores.average_rating as store_rating',
      'stores.owner_id as store_owner_id',
      'categories.name as category_name',
      'categories.slug as category_slug',
      'categories.description as category_description'
    ])
    .leftJoin('stores', 'products.store_id', 'stores.id')
    .leftJoin('categories', 'products.category_id', 'categories.id')
    .where(whereClause)
    .where('products.status', 'active') // SÉCURITÉ: Seuls les produits actifs sont accessibles publiquement
    .whereNull('products.deleted_at')
    .first();

  if (!product) {
    throw commonErrors.notFound('Produit');
  }

  // Incrémenter le compteur de vues
  await db('products')
    .where({ id: product.id })
    .increment('views_count', 1);

  // Récupérer les produits similaires
  const similarProductsRaw = await db('products')
    .select(['id', 'name', 'slug', 'price', 'primary_image', 'average_rating'])
    .where('category_id', product.category_id)
    .where('id', '!=', product.id)
    .where('status', 'active')
    .whereNull('deleted_at')
    .limit(4);
  
  // Normaliser les images des produits similaires
  const similarProducts = similarProductsRaw.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: parseFloat(p.price),
    primaryImage: getImageUrl(p.primary_image),
    averageRating: p.average_rating ? parseFloat(p.average_rating) : 0
  }));

    // Parser les images si c'est une chaîne JSON
    let imagesArray = [];
    if (product.images) {
      if (typeof product.images === 'string') {
        try {
          imagesArray = JSON.parse(product.images);
        } catch {
          imagesArray = [product.images];
        }
      } else if (Array.isArray(product.images)) {
        imagesArray = product.images;
      }
    }
    
    // Si pas d'images dans le tableau mais primary_image existe, l'ajouter
    if (imagesArray.length === 0 && product.primary_image) {
      imagesArray = [product.primary_image];
    }
    
    // Construire les URLs complètes pour toutes les images
    const normalizedImages = imagesArray.map(img => {
      if (typeof img === 'string') {
        return getImageUrl(img);
      } else if (img && typeof img === 'object') {
        const imagePath = img.url || img.path || img.image_url || img.src || '';
        return getImageUrl(imagePath);
      }
      return null;
    }).filter(img => img !== null);
    
    // Formater la réponse
    const formattedProduct = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.short_description,
      sku: product.sku,
      price: parseFloat(product.price),
      compareAtPrice: product.compare_at_price ? parseFloat(product.compare_at_price) : null,
      currency: product.currency,
      images: normalizedImages,
      primaryImage: getImageUrl(product.primary_image),
      videos: product.videos || [],
    
    // Attributs spécifiques à la mode africaine
    fabricType: product.fabric_type,
    fabricOrigin: product.fabric_origin,
    culturalSignificance: (() => {
      if (!product.cultural_significance) return null;
      if (typeof product.cultural_significance === 'string') {
        try {
          return JSON.parse(product.cultural_significance);
        } catch {
          return product.cultural_significance;
        }
      }
      return product.cultural_significance;
    })(),
    careInstructions: (() => {
      if (!product.care_instructions) return null;
      if (typeof product.care_instructions === 'string') {
        try {
          return JSON.parse(product.care_instructions);
        } catch {
          return product.care_instructions;
        }
      }
      return product.care_instructions;
    })(),
    artisanName: product.artisan_name,
    artisanStory: product.artisan_story,
    artisanLocation: product.artisan_location,
    
    // Attributs physiques
    dimensions: (() => {
      if (!product.dimensions) return null;
      if (typeof product.dimensions === 'string') {
        try {
          return JSON.parse(product.dimensions);
        } catch {
          return product.dimensions;
        }
      }
      return product.dimensions;
    })(),
    weight: product.weight ? parseFloat(product.weight) : null,
    colorsAvailable: (() => {
      if (!product.colors_available) return [];
      if (typeof product.colors_available === 'string') {
        try {
          return JSON.parse(product.colors_available);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.colors_available) ? product.colors_available : [];
    })(),
    sizesAvailable: (() => {
      if (!product.sizes_available) return [];
      if (typeof product.sizes_available === 'string') {
        try {
          return JSON.parse(product.sizes_available);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.sizes_available) ? product.sizes_available : [];
    })(),
    materials: (() => {
      if (!product.materials) return [];
      if (typeof product.materials === 'string') {
        try {
          return JSON.parse(product.materials);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.materials) ? product.materials : [];
    })(),
    
    // Inventaire
    stockQuantity: product.stock_quantity,
    reservedQuantity: product.reserved_quantity || 0,
    lowStockThreshold: product.low_stock_threshold,
    trackInventory: product.track_inventory,
    allowBackorders: product.allow_backorders,
    
    // Statut et paramètres
    status: product.status,
    featured: product.featured,
    customizable: product.customizable,
    
    // Expédition
    requiresShipping: product.requires_shipping,
    shippingWeight: product.shipping_weight ? parseFloat(product.shipping_weight) : null,
    shippingDimensions: product.shipping_dimensions,
    fragile: product.fragile,
    
    // SEO
    metaTitle: product.meta_title,
    metaDescription: product.meta_description,
    metaKeywords: product.meta_keywords,
    
    // Analytiques
    viewsCount: product.views_count || 0,
    salesCount: product.sales_count || 0,
    totalRevenue: product.total_revenue ? parseFloat(product.total_revenue) : 0,
    averageRating: product.average_rating ? parseFloat(product.average_rating) : 0,
    reviewsCount: product.reviews_count || 0,
    wishlistCount: product.wishlist_count || 0,
    
    // Attributs et variantes
    attributes: product.attributes,
    variants: product.variants,
    
    // Saisonnalité
    seasons: (() => {
      if (!product.seasons) return [];
      if (typeof product.seasons === 'string') {
        try {
          return JSON.parse(product.seasons);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.seasons) ? product.seasons : [];
    })(),
    occasions: (() => {
      if (!product.occasions) return [];
      if (typeof product.occasions === 'string') {
        try {
          return JSON.parse(product.occasions);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.occasions) ? product.occasions : [];
    })(),
    tags: (() => {
      if (!product.tags) return [];
      if (typeof product.tags === 'string') {
        try {
          return JSON.parse(product.tags);
        } catch {
          return [];
        }
      }
      return Array.isArray(product.tags) ? product.tags : [];
    })(),
    
    // Boutique
    store: {
      id: product.store_id,
      name: product.store_name,
      slug: product.store_slug,
      logo: product.store_logo,
      description: product.store_description,
      country: product.store_country,
      city: product.store_city,
      rating: product.store_rating ? parseFloat(product.store_rating) : 0,
      ownerId: product.store_owner_id
    },
    
    // ID du vendeur (pour faciliter les contacts)
    vendorId: product.store_owner_id,
    
    // Catégorie
    category: {
      id: product.category_id,
      name: product.category_name,
      slug: product.category_slug,
      description: product.category_description
    },
    
    // Produits similaires
    similarProducts: similarProducts.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      primaryImage: p.primaryImage,
      averageRating: p.averageRating
    })),
    
    createdAt: product.created_at ? new Date(product.created_at).toISOString() : null,
    updatedAt: product.updated_at ? new Date(product.updated_at).toISOString() : null
  };

  // Mettre en cache le produit
  await cache.set(cacheKey, formattedProduct, 1800); // 30 minutes

  res.json({
    success: true,
    data: formattedProduct
  });
});

/**
 * Créer un nouveau produit
 * POST /api/products
 */
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    shortDescription,
    sku,
    storeId,
    categoryId,
    price,
    compareAtPrice,
    currency = 'FCFA',
    fabricType,
    fabricOrigin,
    culturalSignificance,
    careInstructions,
    dimensions,
    weight,
    colorsAvailable = [],
    sizesAvailable = [],
    materials = [],
    stockQuantity = 0,
    lowStockThreshold = 5,
    trackInventory = true,
    allowBackorders = false,
    status = 'draft',
    featured = false,
    customizable = false,
    requiresShipping = true,
    shippingWeight,
    shippingDimensions,
    fragile = false,
    metaTitle,
    metaDescription,
    metaKeywords,
    artisanName,
    artisanStory,
    artisanLocation,
    attributes,
    variants,
    seasons = [],
    occasions = [],
    tags = []
  } = req.body;

  // Validation des champs requis
  if (!name || !storeId || !categoryId || !price) {
    throw commonErrors.validation({
      name: !name ? 'Nom requis' : null,
      storeId: !storeId ? 'Boutique requise' : null,
      categoryId: !categoryId ? 'Catégorie requise' : null,
      price: !price ? 'Prix requis' : null
    });
  }

  // Vérifier que la boutique existe et appartient à l'utilisateur
  const store = await db('stores')
    .where({ id: storeId })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    throw commonErrors.notFound('Boutique');
  }

  // Vérifier les permissions
  if (req.user.role !== 'admin' && store.owner_id !== req.user.id) {
    throw commonErrors.forbidden('Vous ne pouvez créer des produits que pour vos propres boutiques');
  }

  // Vérifier que la catégorie existe
  const category = await db('categories')
    .where({ id: categoryId })
    .whereNull('deleted_at')
    .first();

  if (!category) {
    throw commonErrors.notFound('Catégorie');
  }

  // Générer un slug unique
  let slug = name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const existingSlug = await db('products')
    .where({ slug, store_id: storeId })
    .whereNull('deleted_at')
    .first();

  if (existingSlug) {
    slug = `${slug}-${Date.now()}`;
  }

  // Créer le produit
  const [product] = await db('products')
    .insert({
      name,
      slug,
      description,
      short_description: shortDescription,
      sku,
      store_id: storeId,
      category_id: categoryId,
      price,
      compare_at_price: compareAtPrice,
      currency,
      fabric_type: fabricType,
      fabric_origin: fabricOrigin,
      cultural_significance: culturalSignificance,
      care_instructions: careInstructions,
      dimensions,
      weight,
      colors_available: JSON.stringify(colorsAvailable),
      sizes_available: JSON.stringify(sizesAvailable),
      materials: JSON.stringify(materials),
      stock_quantity: stockQuantity,
      low_stock_threshold: lowStockThreshold,
      track_inventory: trackInventory,
      allow_backorders: allowBackorders,
      status,
      featured,
      customizable,
      requires_shipping: requiresShipping,
      shipping_weight: shippingWeight,
      shipping_dimensions: shippingDimensions,
      fragile,
      meta_title: metaTitle,
      meta_description: metaDescription,
      meta_keywords: metaKeywords,
      artisan_name: artisanName,
      artisan_story: artisanStory,
      artisan_location: artisanLocation,
      attributes,
      variants,
      seasons: JSON.stringify(seasons),
      occasions: JSON.stringify(occasions),
      tags: JSON.stringify(tags),
      created_by: req.user.id,
      tenant_id: req.user.tenantId
    })
    .returning('*');

  // Mettre à jour le compteur de produits de la boutique
  await db('stores')
    .where({ id: storeId })
    .increment('total_products', 1);

  // Invalider les caches pertinents
  await cache.delPattern(`${CACHE_KEYS.PRODUCTS}*`);
  await cache.delPattern(`${CACHE_KEYS.STORES}*`);

  // Envoyer notification de nouveau produit (si le produit est actif)
  if (product.status === 'active' || product.status === 'published') {
    try {
      await NotificationHelpers.sendNewProductNotification(product, category, req.user.tenantId);
      console.log(`✨ Notification nouveau produit envoyée: ${product.name}`);
    } catch (notifError) {
      console.error('Erreur notification nouveau produit:', notifError);
      // Ne pas faire échouer la création du produit
    }
  }

  res.status(201).json({
    success: true,
    message: 'Produit créé avec succès',
    data: product
  });
});

/**
 * Rechercher des produits
 * GET /api/products/search
 */
const searchProducts = asyncHandler(async (req, res) => {
  const {
    q: query,
    page = 1,
    limit = 20,
    category,
    minPrice,
    maxPrice,
    fabric,
    sortBy = 'relevance'
  } = req.query;

  if (!query) {
    throw commonErrors.badRequest('Requête de recherche requise');
  }

  // Vérifier le cache
  const cacheKey = `${CACHE_KEYS.SEARCH_RESULTS(query)}:${page}:${limit}:${category || ''}:${minPrice || ''}:${maxPrice || ''}`;
  const cachedResults = await cache.get(cacheKey);
  
  if (cachedResults) {
    return res.json({
      success: true,
      data: cachedResults.products,
      pagination: cachedResults.pagination,
      searchQuery: query
    });
  }

  // Recherche avec PostgreSQL full-text search
  let searchQuery = db('products')
    .select([
      'products.id',
      'products.name',
      'products.slug',
      'products.short_description',
      'products.price',
      'products.primary_image',
      'products.fabric_type',
      'products.average_rating',
      'products.reviews_count',
      'stores.name as store_name',
      'categories.name as category_name'
    ])
    .leftJoin('stores', 'products.store_id', 'stores.id')
    .leftJoin('categories', 'products.category_id', 'categories.id')
    .where('products.status', 'active')
    .whereNull('products.deleted_at')
    .where(function() {
      this.whereILike('products.name', `%${query}%`)
        .orWhereILike('products.description', `%${query}%`)
        .orWhereILike('products.fabric_type', `%${query}%`)
        .orWhereRaw(`products.tags::text ilike ?`, [`%${query}%`]);
    });

  // Appliquer les filtres
  if (category) {
    searchQuery = searchQuery.where('categories.slug', category);
  }

  if (minPrice) {
    searchQuery = searchQuery.where('products.price', '>=', minPrice);
  }

  if (maxPrice) {
    searchQuery = searchQuery.where('products.price', '<=', maxPrice);
  }

  if (fabric) {
    searchQuery = searchQuery.whereILike('products.fabric_type', `%${fabric}%`);
  }

  // Tri
  if (sortBy === 'price_asc') {
    searchQuery = searchQuery.orderBy('products.price', 'asc');
  } else if (sortBy === 'price_desc') {
    searchQuery = searchQuery.orderBy('products.price', 'desc');
  } else if (sortBy === 'rating') {
    searchQuery = searchQuery.orderBy('products.average_rating', 'desc');
  } else {
    // Par défaut, trier par pertinence (featured d'abord, puis date de création)
    searchQuery = searchQuery.orderBy('products.featured', 'desc')
      .orderBy('products.created_at', 'desc');
  }

  // Pagination manuelle pour éviter les problèmes avec db.helpers
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const countQuery = searchQuery.clone();
  
  const [total, products] = await Promise.all([
    countQuery.clearSelect().clearOrder().count('products.id as count').first(),
    searchQuery.limit(parseInt(limit)).offset(offset)
  ]);

  const totalCount = parseInt(total?.count || 0);
  const pagination = {
    page: parseInt(page),
    limit: parseInt(limit),
    total: totalCount,
    pages: Math.ceil(totalCount / parseInt(limit)),
    hasNextPage: parseInt(page) < Math.ceil(totalCount / parseInt(limit)),
    hasPrevPage: parseInt(page) > 1
  };

  const searchResults = {
    products,
    pagination
  };

  // Mettre en cache les résultats
  await cache.set(cacheKey, searchResults, 600); // 10 minutes

  res.json({
    success: true,
    data: products,
    pagination,
    searchQuery: query
  });
});

/**
 * Fonction utilitaire pour notifier le retour en stock
 * À appeler quand le stock d'un produit passe de 0 à > 0
 */
const notifyBackInStock = async (productId, tenantId) => {
  try {
    // Récupérer le produit avec sa catégorie
    const product = await db('products')
      .join('categories', 'products.category_id', 'categories.id')
      .where('products.id', productId)
      .where('products.tenant_id', tenantId)
      .select(
        'products.*',
        'categories.name as category_name'
      )
      .first();

    if (!product || product.stock_quantity <= 0) {
      return;
    }

    // Récupérer les utilisateurs intéressés par ce produit
    // (dans une vraie app, on aurait une table wishlist ou notifications_interesse)
    const interestedUsers = await NotificationHelpers.getUsersInterestedInProduct(productId, tenantId);
    
    if (interestedUsers.length > 0) {
      await NotificationHelpers.sendBackInStockNotification(product, interestedUsers, tenantId);
      console.log(`🔄 Notification retour en stock envoyée pour: ${product.name}`);
    }

  } catch (error) {
    console.error('Erreur notification retour en stock:', error);
  }
};

/**
 * Fonction utilitaire pour notifier les promotions sur produits
 * À appeler quand un produit est mis en promotion
 */
const notifyProductSale = async (productId, saleData, tenantId) => {
  try {
    // Récupérer le produit
    const product = await db('products')
      .where('id', productId)
      .where('tenant_id', tenantId)
      .first();

    if (!product) {
      return;
    }

    // Récupérer les utilisateurs intéressés
    const interestedUsers = await NotificationHelpers.getUsersInterestedInProduct(productId, tenantId);
    
    if (interestedUsers.length > 0) {
      await NotificationHelpers.sendProductOnSaleNotification(product, saleData, tenantId);
      console.log(`🔥 Notification promotion envoyée pour: ${product.name}`);
    }

  } catch (error) {
    console.error('Erreur notification promotion produit:', error);
  }
};

/**
 * Fonction pour mettre à jour le stock d'un produit avec notification
 * À utiliser dans les autres contrôleurs (orders, etc.)
 */
const updateProductStock = async (productId, newQuantity, tenantId) => {
  try {
    // Récupérer l'ancien stock
    const oldProduct = await db('products')
      .where('id', productId)
      .first();

    if (!oldProduct) {
      throw new Error('Produit non trouvé');
    }

    // Mettre à jour le stock
    await db('products')
      .where('id', productId)
      .update({
        stock_quantity: newQuantity,
        updated_at: new Date()
      });

    // Si le produit était en rupture et revient en stock
    if (oldProduct.stock_quantity === 0 && newQuantity > 0) {
      await notifyBackInStock(productId, tenantId);
    }

    return true;

  } catch (error) {
    console.error('Erreur mise à jour stock produit:', error);
    throw error;
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  searchProducts,
  notifyBackInStock,
  notifyProductSale,
  updateProductStock
};