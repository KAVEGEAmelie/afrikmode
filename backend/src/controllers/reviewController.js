const db = require('../config/database');
const { paginate } = require('../config/database');
const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const upload = require('../middleware/upload');
const { cache, CACHE_KEYS } = require('../config/redis');

/**
 * Créer un nouvel avis sur un produit
 * POST /api/reviews
 */
/**
 * Créer un avis produit (avec gestion des doublons)
 * @route POST /api/reviews
 */
const createReview = asyncHandler(async (req, res) => {
  // Accepter à la fois product_id (snake_case) et productId (camelCase) pour compatibilité
  const productId = req.body.productId || req.body.product_id;
  let orderId = req.body.orderId || req.body.order_id;
  const { rating, comment, title } = req.body;
  const userId = req.user.id;

  // Récupérer les images uploadées via multer
  const uploadedImages = req.files ? req.files.map(file => `/uploads/reviews/${file.filename}`) : [];

  // Validation
  if (!productId || !rating) {
    throw commonErrors.badRequest('Produit ID et note requis');
  }

  if (rating < 1 || rating > 5) {
    throw commonErrors.badRequest('La note doit être entre 1 et 5');
  }

  console.log(`📝 Création d'avis pour le produit: ${productId}, utilisateur: ${userId}, note: ${rating}`);

  // Vérifier que le produit existe
  const product = await db('products')
    .where({ id: productId })
    .whereNull('deleted_at')
    .first();

  if (!product) {
    console.error(`❌ Produit ${productId} introuvable`);
    throw commonErrors.notFound('Produit introuvable');
  }

  console.log(`✅ Produit trouvé: ${product.name}`);

  // Vérifier si c'est un achat vérifié
  let verifiedPurchase = false;
  if (orderId) {
    const orderItem = await db('order_items as oi')
      .join('orders as o', 'oi.order_id', 'o.id')
      .where('o.id', orderId)
      .where('o.customer_id', userId)
      .where('oi.product_id', productId)
      .where('o.status', 'delivered')
      .first();

    if (orderItem) {
      verifiedPurchase = true;
    }
  } else {
    // Vérifier si l'utilisateur a déjà acheté ce produit
    const hasOrdered = await db('order_items as oi')
      .join('orders as o', 'oi.order_id', 'o.id')
      .where('o.customer_id', userId)
      .where('oi.product_id', productId)
      .where('o.status', 'delivered')
      .first();

    if (hasOrdered) {
      verifiedPurchase = true;
      orderId = hasOrdered.order_id;
    }
  }

  // Utiliser INSERT ... ON CONFLICT pour gérer les doublons automatiquement
  try {
    const reviewData = {
      customer_id: userId,
      product_id: productId,
      order_id: orderId || null,
      rating,
      title: title || null,
      comment: comment || null,
      media_urls: JSON.stringify(uploadedImages),
      verified_purchase: verifiedPurchase,
      status: 'published',
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    };

    // Insérer directement sans ON CONFLICT pour permettre plusieurs avis
    const [result] = await db('product_reviews')
      .insert(reviewData)
      .returning('id');

    const reviewId = result.id || result;
    console.log(`✅ Avis créé avec ID: ${reviewId}`);

    // Récupérer l'avis créé avec les infos utilisateur
    const review = await db('product_reviews as r')
      .select([
        'r.*',
        'u.first_name',
        'u.last_name',
        'u.avatar_url as avatar'
      ])
      .join('users as u', 'r.customer_id', 'u.id')
      .where('r.id', reviewId)
      .first();

    console.log(`📄 Avis récupéré:`, {
      id: review.id,
      product_id: review.product_id,
      customer_id: review.customer_id,
      status: review.status,
      rating: review.rating
    });

    // Mettre à jour les statistiques du produit (en arrière-plan)
    updateProductRatingStats(productId).catch(error => {
      console.error('Erreur mise à jour stats produit:', error);
    });

    // Invalider le cache du produit pour forcer le rafraîchissement
    try {
      const productCacheKey = `${CACHE_KEYS.PRODUCTS}:${productId}`;
      await cache.del(productCacheKey);
      console.log(`✅ Cache invalidé pour le produit ${productId}`);
    } catch (cacheError) {
      console.warn('⚠️ Erreur invalidation cache:', cacheError);
    }

    res.status(201).json({
      success: true,
      message: 'Votre avis a été publié avec succès !',
      data: {
        id: review.id,
        customerId: review.customer_id,
        productId: review.product_id,
        orderId: review.order_id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        mediaUrls: review.media_urls,
        verifiedPurchase: review.verified_purchase,
        status: review.status,
        createdAt: review.created_at,
        user: {
          firstName: review.first_name,
          lastName: review.last_name,
          avatar: review.avatar
        }
      }
    });
  } catch (error) {
    console.error('Erreur création/mise à jour avis:', error);
    throw error;
  }
});

/**
 * Récupérer les avis d'un produit
 * GET /api/reviews/product/:productId
 */
const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const {
    page = 1,
    limit = 10,
    rating,
    sortBy = 'created_at',
    sortOrder = 'desc',
    verifiedOnly = false
  } = req.query;

  console.log(`📋 Récupération des avis pour le produit ${productId}`);

  let query = db('product_reviews as r')
    .select([
      'r.id',
      'r.rating',
      'r.title',
      'r.comment',
      'r.media_urls',
      'r.verified_purchase',
      'r.helpful_count',
      'r.not_helpful_count',
      'r.seller_response',
      'r.seller_response_date',
      'r.created_at',
      'r.status',
      'u.first_name',
      'u.last_name',
      'u.avatar_url as avatar'
    ])
    .join('users as u', 'r.customer_id', 'u.id')
    .where('r.product_id', productId)
    .where('r.status', 'published') // Seulement les avis publiés
    .whereNull('r.deleted_at');

  // Compter tous les avis pour ce produit (debug)
  const totalCount = await db('product_reviews')
    .where('product_id', productId)
    .whereNull('deleted_at')
    .count('* as count')
    .first();
  
  const publishedCount = await db('product_reviews')
    .where('product_id', productId)
    .where('status', 'published')
    .whereNull('deleted_at')
    .count('* as count')
    .first();

  console.log(`📊 Total avis: ${totalCount?.count || 0}, Publiés: ${publishedCount?.count || 0}`);

  // Filtre par note
  if (rating) {
    query = query.where('r.rating', rating);
  }

  // Filtre achats vérifiés
  if (verifiedOnly === 'true') {
    query = query.where('r.verified_purchase', true);
  }

  // Tri
  const validSortFields = ['created_at', 'rating', 'helpful_count'];
  const sortField = validSortFields.includes(sortBy) ? `r.${sortBy}` : 'r.created_at';
  const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
  
  query = query.orderBy(sortField, order);

  // Pagination
  const result = await paginate(query, page, limit);

  console.log(`✅ Avis trouvés: ${result.data.length}/${result.pagination.total}`);

  // Pour chaque avis, vérifier si l'utilisateur actuel l'a trouvé utile
  if (req.user) {
    const reviewIds = result.data.map(r => r.id);
    const userHelpful = await db('review_helpfulness')
      .select(['review_id', 'is_helpful'])
      .where('user_id', req.user.id)
      .whereIn('review_id', reviewIds);

    const helpfulMap = userHelpful.reduce((acc, h) => {
      acc[h.review_id] = h.is_helpful;
      return acc;
    }, {});

    result.data = result.data.map(review => ({
      ...review,
      userHelpfulVote: helpfulMap[review.id] || null
    }));
  }

  // Statistiques globales
  const [stats] = await db('product_reviews')
    .select([
      db.raw('COUNT(*) as total_reviews'),
      db.raw('AVG(rating) as average_rating'),
      db.raw('SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as rating_5'),
      db.raw('SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as rating_4'),
      db.raw('SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as rating_3'),
      db.raw('SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as rating_2'),
      db.raw('SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as rating_1'),
      db.raw('SUM(CASE WHEN verified_purchase = true THEN 1 ELSE 0 END) as verified_count')
    ])
    .where('product_id', productId)
    .where('status', 'published')
    .whereNull('deleted_at');

  res.json({
    success: true,
    data: result.data.map(review => ({
      id: review.id,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      images: review.media_urls && typeof review.media_urls === 'string' && review.media_urls.trim() !== '' ? JSON.parse(review.media_urls) : [],
      verified_purchase: review.verified_purchase,
      helpful_count: review.helpful_count || 0,
      not_helpful_count: review.not_helpful_count || 0,
      vendor_response: review.seller_response,
      vendor_response_date: review.seller_response_date ? new Date(review.seller_response_date).toISOString() : null,
      user: {
        first_name: review.first_name,
        last_name: review.last_name,
        avatar: review.avatar
      },
      created_at: review.created_at ? new Date(review.created_at).toISOString() : null
    })),
    stats: {
      total_reviews: parseInt(stats.total_reviews) || 0,
      average_rating: parseFloat(stats.average_rating) || 0,
      rating_distribution: {
        5: parseInt(stats.rating_5) || 0,
        4: parseInt(stats.rating_4) || 0,
        3: parseInt(stats.rating_3) || 0,
        2: parseInt(stats.rating_2) || 0,
        1: parseInt(stats.rating_1) || 0
      },
      verified_count: parseInt(stats.verified_count) || 0
    },
    pagination: result.pagination
  });
});

/**
 * Mettre à jour un avis
 * PUT /api/reviews/:id
 */
const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, comment, images } = req.body;
  const userId = req.user.id;

  const review = await db('product_reviews')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!review) {
    throw commonErrors.notFound('Avis introuvable');
  }

  if (review.customer_id !== userId) {
    throw commonErrors.forbidden('Vous ne pouvez modifier que vos propres avis');
  }

  const updateData = {
    updated_at: db.fn.now()
  };

  if (rating !== undefined) {
    if (rating < 1 || rating > 5) {
      throw commonErrors.badRequest('La note doit être entre 1 et 5');
    }
    updateData.rating = rating;
  }

  if (comment !== undefined) {
    updateData.comment = comment;
  }

  if (images !== undefined) {
    updateData.media_urls = JSON.stringify(images);
  }

  // Remettre en modération après modification
  updateData.status = 'pending';
  updateData.updated_at = db.fn.now();

  await db('product_reviews')
    .where({ id })
    .update(updateData);

  // Mettre à jour les stats produit
  updateProductRatingStats(review.product_id).catch(console.error);

  res.json({
    success: true,
    message: 'Avis mis à jour avec succès'
  });
});

/**
 * Supprimer un avis
 * DELETE /api/reviews/:id
 */
const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const review = await db('product_reviews')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!review) {
    throw commonErrors.notFound('Avis introuvable');
  }

  if (review.customer_id !== userId) {
    throw commonErrors.forbidden('Vous ne pouvez supprimer que vos propres avis');
  }

  await db('product_reviews')
    .where({ id })
    .update({ deleted_at: db.fn.now() });

  // Mettre à jour les stats produit
  updateProductRatingStats(review.product_id).catch(console.error);

  res.json({
    success: true,
    message: 'Avis supprimé avec succès'
  });
});

/**
 * Marquer un avis comme utile/pas utile
 * POST /api/reviews/:id/helpful
 */
const markReviewHelpful = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isHelpful } = req.body; // true = utile, false = pas utile
  const userId = req.user.id;

  if (typeof isHelpful !== 'boolean') {
    throw commonErrors.badRequest('isHelpful doit être un booléen');
  }

  const review = await db('product_reviews')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!review) {
    throw commonErrors.notFound('Avis introuvable');
  }

  // Vérifier si l'utilisateur a déjà voté
  const existingVote = await db('review_helpfulness')
    .where({ review_id: id, user_id: userId })
    .first();

  if (existingVote) {
    // Mettre à jour le vote
    await db('review_helpfulness')
      .where({ review_id: id, user_id: userId })
      .update({ is_helpful: isHelpful });
  } else {
    // Créer un nouveau vote
    await db('review_helpfulness').insert({
      review_id: id,
      user_id: userId,
      is_helpful: isHelpful
    });
  }

  // Recalculer les compteurs
  const helpfulCount = await db('review_helpfulness')
    .where({ review_id: id, is_helpful: true })
    .count('* as count')
    .first();

  const notHelpfulCount = await db('review_helpfulness')
    .where({ review_id: id, is_helpful: false })
    .count('* as count')
    .first();

  // Mettre à jour les compteurs dans product_reviews
  await db('product_reviews')
    .where({ id })
    .update({
      helpful_count: parseInt(helpfulCount?.count) || 0,
      not_helpful_count: parseInt(notHelpfulCount?.count) || 0
    });

  res.json({
    success: true,
    message: 'Vote enregistré',
    data: {
      helpful_count: parseInt(helpfulCount?.count) || 0,
      not_helpful_count: parseInt(notHelpfulCount?.count) || 0
    }
  });
});

/**
 * Récupérer les avis de l'utilisateur connecté
 * GET /api/reviews/my-reviews
 */
const getMyReviews = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10 } = req.query;

  console.log(`📋 getMyReviews - User ID: ${userId}`);

  let query = db('product_reviews as r')
    .select([
      'r.*',
      'p.name as product_name',
      'p.slug as product_slug',
      'p.primary_image as product_image'
    ])
    .join('products as p', 'r.product_id', 'p.id')
    .where('r.customer_id', userId)
    .whereNull('r.deleted_at')
    .orderBy('r.created_at', 'desc');

  const result = await paginate(query, page, limit);

  console.log(`✅ Avis trouvés pour l'utilisateur ${userId}: ${result.data.length} avis`);

  res.json({
    success: true,
    data: result.data.map(review => ({
      id: review.id,
      product_id: review.product_id,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      images: review.media_urls && typeof review.media_urls === 'string' && review.media_urls.trim() !== '' ? JSON.parse(review.media_urls) : [],
      verified_purchase: review.verified_purchase,
      status: review.status,
      helpful_count: review.helpful_count || 0,
      not_helpful_count: review.not_helpful_count || 0,
      vendor_response: review.seller_response ? {
        response: review.seller_response,
        responded_at: review.seller_response_date
      } : null,
      product: {
        name: review.product_name,
        slug: review.product_slug,
        image: review.product_image
      },
      created_at: review.created_at,
      updated_at: review.updated_at
    })),
    pagination: result.pagination
  });
});

/**
 * Fonction helper: Mettre à jour les statistiques de notation d'un produit
 */
async function updateProductRatingStats(productId) {
  const [stats] = await db('product_reviews')
    .select([
      db.raw('COUNT(*) as total_reviews'),
      db.raw('AVG(rating) as average_rating')
    ])
    .where('product_id', productId)
    .where('status', 'published')
    .whereNull('deleted_at');

  await db('products')
    .where({ id: productId })
    .update({
      average_rating: parseFloat(stats.average_rating) || 0,
      reviews_count: parseInt(stats.total_reviews) || 0
    });
}

/**
 * Récupérer les statistiques d'avis d'un produit
 * GET /api/reviews/product/:productId/stats
 */
const getProductStats = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // Vérifier que le produit existe
  const product = await db('products')
    .where({ id: productId })
    .whereNull('deleted_at')
    .first();

  if (!product) {
    throw commonErrors.notFound('Produit introuvable');
  }

  // Récupérer les statistiques
  const [stats] = await db('product_reviews')
    .select([
      db.raw('COUNT(*) as total_reviews'),
      db.raw('AVG(rating) as average_rating'),
      db.raw('SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star'),
      db.raw('SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star'),
      db.raw('SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star'),
      db.raw('SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star'),
      db.raw('SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star')
    ])
    .where('product_id', productId)
    .where('status', 'published')
    .whereNull('deleted_at');

  res.json({
    success: true,
    data: {
      total_reviews: parseInt(stats.total_reviews) || 0,
      average_rating: parseFloat(stats.average_rating) || 0,
      rating_distribution: {
        5: parseInt(stats.five_star) || 0,
        4: parseInt(stats.four_star) || 0,
        3: parseInt(stats.three_star) || 0,
        2: parseInt(stats.two_star) || 0,
        1: parseInt(stats.one_star) || 0
      }
    }
  });
});

/**
 * Récupérer tous les avis des produits d'un vendeur
 * GET /api/vendor/reviews
 */
const getVendorReviews = asyncHandler(async (req, res) => {
  const vendorId = req.user.id;
  const { status, rating, page = 1, limit = 20, search } = req.query;

  console.log(`📊 Récupération des avis pour le vendeur: ${vendorId}`);

  // Récupérer le store_id du vendeur
  const store = await db('stores')
    .where({ vendor_id: vendorId })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    throw commonErrors.notFound('Boutique non trouvée');
  }

  console.log(`✅ Boutique trouvée: ${store.name} (ID: ${store.id})`);

  // Query de base pour les avis
  let query = db('reviews as r')
    .select([
      'r.id',
      'r.product_id',
      'r.user_id',
      'r.rating',
      'r.comment as content',
      'r.title',
      'r.images',
      'r.status',
      'r.verified_purchase',
      'r.helpful_count',
      'r.created_at',
      'r.updated_at',
      'r.vendor_reply',
      'r.vendor_reply_at',
      'p.name as product_name',
      'p.images as product_images',
      'u.first_name as customer_first_name',
      'u.last_name as customer_last_name',
      'u.email as customer_email',
      'u.profile_picture as customer_avatar'
    ])
    .join('products as p', 'r.product_id', 'p.id')
    .join('users as u', 'r.user_id', 'u.id')
    .where('p.store_id', store.id)
    .whereNull('r.deleted_at')
    .whereNull('p.deleted_at');

  // Filtrer par statut si fourni
  if (status && status !== 'all') {
    query = query.where('r.status', status);
  }

  // Filtrer par note si fourni
  if (rating && rating !== 'all') {
    query = query.where('r.rating', parseInt(rating));
  }

  // Recherche dans le contenu, titre, nom du client ou nom du produit
  if (search) {
    query = query.where(function() {
      this.where('r.comment', 'ilike', `%${search}%`)
        .orWhere('r.title', 'ilike', `%${search}%`)
        .orWhere('p.name', 'ilike', `%${search}%`)
        .orWhere(db.raw("CONCAT(u.first_name, ' ', u.last_name)"), 'ilike', `%${search}%`);
    });
  }

  // Pagination
  const offset = (page - 1) * limit;
  const [reviews, totalResult] = await Promise.all([
    query.clone()
      .orderBy('r.created_at', 'desc')
      .limit(limit)
      .offset(offset),
    query.clone().count('* as count').first()
  ]);

  const total = parseInt(totalResult.count) || 0;

  // Transformer les avis pour le frontend
  const transformedReviews = reviews.map(review => ({
    id: review.id,
    product_id: review.product_id,
    product_name: review.product_name,
    product_image: review.product_images ? (Array.isArray(review.product_images) ? review.product_images[0] : JSON.parse(review.product_images)[0]) : null,
    customer_name: `${review.customer_first_name} ${review.customer_last_name}`,
    customer_email: review.customer_email,
    customer_avatar: review.customer_avatar,
    rating: review.rating,
    title: review.title,
    content: review.content,
    images: review.images ? (typeof review.images === 'string' ? JSON.parse(review.images) : review.images) : [],
    status: review.status,
    verified_purchase: review.verified_purchase,
    helpful_count: review.helpful_count || 0,
    created_at: review.created_at,
    vendor_reply: review.vendor_reply ? {
      content: review.vendor_reply,
      created_at: review.vendor_reply_at
    } : null
  }));

  // Calculer les statistiques
  const statsQuery = db('reviews as r')
    .join('products as p', 'r.product_id', 'p.id')
    .where('p.store_id', store.id)
    .whereNull('r.deleted_at')
    .whereNull('p.deleted_at');

  const [stats] = await Promise.all([
    statsQuery.clone().select([
      db.raw('AVG(r.rating) as average_rating'),
      db.raw('COUNT(*) as total_reviews'),
      db.raw('COUNT(CASE WHEN r.rating = 5 THEN 1 END) as five_star'),
      db.raw('COUNT(CASE WHEN r.rating = 4 THEN 1 END) as four_star'),
      db.raw('COUNT(CASE WHEN r.rating = 3 THEN 1 END) as three_star'),
      db.raw('COUNT(CASE WHEN r.rating = 2 THEN 1 END) as two_star'),
      db.raw('COUNT(CASE WHEN r.rating = 1 THEN 1 END) as one_star'),
      db.raw("COUNT(CASE WHEN r.status = 'pending' THEN 1 END) as pending_reviews"),
      db.raw("COUNT(CASE WHEN r.status = 'reported' THEN 1 END) as reported_reviews"),
      db.raw("COUNT(CASE WHEN r.created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as recent_reviews")
    ]).first()
  ]);

  const totalReviews = parseInt(stats.total_reviews) || 0;
  const ratingDistribution = [
    { rating: 5, count: parseInt(stats.five_star) || 0, percentage: totalReviews > 0 ? ((parseInt(stats.five_star) || 0) / totalReviews * 100).toFixed(1) : 0 },
    { rating: 4, count: parseInt(stats.four_star) || 0, percentage: totalReviews > 0 ? ((parseInt(stats.four_star) || 0) / totalReviews * 100).toFixed(1) : 0 },
    { rating: 3, count: parseInt(stats.three_star) || 0, percentage: totalReviews > 0 ? ((parseInt(stats.three_star) || 0) / totalReviews * 100).toFixed(1) : 0 },
    { rating: 2, count: parseInt(stats.two_star) || 0, percentage: totalReviews > 0 ? ((parseInt(stats.two_star) || 0) / totalReviews * 100).toFixed(1) : 0 },
    { rating: 1, count: parseInt(stats.one_star) || 0, percentage: totalReviews > 0 ? ((parseInt(stats.one_star) || 0) / totalReviews * 100).toFixed(1) : 0 }
  ];

  console.log(`✅ ${transformedReviews.length} avis récupérés sur ${total} au total`);
  console.log(`📊 Note moyenne: ${parseFloat(stats.average_rating).toFixed(1)}/5`);

  res.json({
    success: true,
    data: {
      reviews: transformedReviews,
      stats: {
        average_rating: parseFloat(stats.average_rating) || 0,
        total_reviews: totalReviews,
        rating_distribution: ratingDistribution,
        recent_reviews: parseInt(stats.recent_reviews) || 0,
        pending_reviews: parseInt(stats.pending_reviews) || 0,
        reported_reviews: parseInt(stats.reported_reviews) || 0
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        totalPages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * Répondre à un avis en tant que vendeur
 * POST /api/vendor/reviews/:reviewId/reply
 */
const replyToReview = asyncHandler(async (req, res) => {
  const vendorId = req.user.id;
  const { reviewId } = req.params;
  const { reply } = req.body;

  console.log(`💬 Vendeur ${vendorId} répond à l'avis ${reviewId}`);

  if (!reply || reply.trim().length === 0) {
    throw commonErrors.badRequest('La réponse ne peut pas être vide');
  }

  // Récupérer le store_id du vendeur
  const store = await db('stores')
    .where({ vendor_id: vendorId })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    throw commonErrors.notFound('Boutique non trouvée');
  }

  // Vérifier que l'avis existe et appartient à un produit du vendeur
  const review = await db('reviews as r')
    .select('r.*', 'p.store_id')
    .join('products as p', 'r.product_id', 'p.id')
    .where('r.id', reviewId)
    .whereNull('r.deleted_at')
    .first();

  if (!review) {
    throw commonErrors.notFound('Avis non trouvé');
  }

  if (review.store_id !== store.id) {
    throw commonErrors.forbidden('Vous ne pouvez pas répondre à cet avis');
  }

  // Mettre à jour l'avis avec la réponse du vendeur
  await db('reviews')
    .where({ id: reviewId })
    .update({
      vendor_reply: reply,
      vendor_reply_at: db.fn.now(),
      updated_at: db.fn.now()
    });

  console.log(`✅ Réponse ajoutée à l'avis ${reviewId}`);

  res.json({
    success: true,
    message: 'Réponse publiée avec succès',
    data: {
      vendor_reply: reply,
      vendor_reply_at: new Date()
    }
  });
});

/**
 * Signaler un avis comme inapproprié
 * POST /api/reviews/:id/report
 */
const reportReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const userId = req.user.id;

  if (!reason || !reason.trim()) {
    throw commonErrors.badRequest('Veuillez indiquer la raison du signalement');
  }

  const review = await db('product_reviews')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!review) {
    throw commonErrors.notFound('Avis introuvable');
  }

  // Vérifier si l'utilisateur a déjà signalé cet avis
  const existingReport = await db('review_reports')
    .where({
      review_id: id,
      reporter_id: userId
    })
    .first();

  if (existingReport) {
    throw commonErrors.badRequest('Vous avez déjà signalé cet avis');
  }

  // Créer le signalement
  await db('review_reports').insert({
    review_id: id,
    reporter_id: userId,
    reason,
    status: 'pending',
    created_at: db.fn.now()
  });

  // Incrémenter le compteur de signalements
  await db('product_reviews')
    .where({ id })
    .increment('report_count', 1);

  // Si plus de 3 signalements, passer en modération
  const updatedReview = await db('product_reviews')
    .where({ id })
    .first();

  if (updatedReview.report_count >= 3 && updatedReview.status === 'published') {
    await db('product_reviews')
      .where({ id })
      .update({ status: 'flagged' });
  }

  res.json({
    success: true,
    message: 'Signalement enregistré avec succès'
  });
});

module.exports = {
  createReview,
  getProductReviews,
  getProductStats,
  updateReview,
  deleteReview,
  markReviewHelpful,
  reportReview,
  getMyReviews,
  getVendorReviews,
  replyToReview
};
