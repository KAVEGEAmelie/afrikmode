const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');

/**
 * @desc    Get vendor reviews
 * @route   GET /api/vendor/reviews
 * @access  Private/Vendor
 */
exports.getVendorReviews = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { page = 1, limit = 20, rating, status, sortBy = 'created_at' } = req.query;
    const offset = (page - 1) * limit;

    let query = db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .join('users as u', 'r.customer_id', 'u.id')
      .where('s.owner_id', vendorId)
      .select(
        'r.id',
        'r.product_id',
        'r.customer_id as user_id',
        'r.rating',
        'r.comment',
        'r.status',
        'r.created_at',
        'r.seller_response as vendor_response',
        'r.seller_response_date as responded_at',
        'p.name as product_name',
        'p.images as product_images',
        'u.first_name',
        'u.last_name'
      );

    if (rating) query = query.where('r.rating', rating);
    if (status) query = query.where('r.status', status);

    const [{ count: total }] = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where(builder => {
        if (rating) builder.where('r.rating', rating);
        if (status) builder.where('r.status', status);
      })
      .count('r.id as count');

    const reviews = await query
      .orderBy(sortBy, 'desc')
      .limit(limit)
      .offset(offset);

    // Mapper les résultats pour extraire la première image du tableau
    const mappedReviews = reviews.map(review => {
      let productImage = null;
      if (review.product_images) {
        const images = typeof review.product_images === 'string' ? JSON.parse(review.product_images) : review.product_images;
        productImage = Array.isArray(images) && images.length > 0 ? images[0] : null;
      }
      return {
        ...review,
        product_image: productImage,
        product_images: undefined // Supprimer le champ original
      };
    });

    successResponse(res, {
      reviews: mappedReviews,
      pagination: { page: parseInt(page), limit: parseInt(limit), total: parseInt(total), pages: Math.ceil(total / limit) }
    }, 'Reviews retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Respond to review
 * @route   POST /api/vendor/reviews/:id/respond
 * @access  Private/Vendor
 */
exports.respondToReview = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;
    const { response } = req.body;

    // Verify review belongs to vendor's product
    const review = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('r.id', id)
      .where('s.owner_id', vendorId)
      .first('r.*');

    if (!review) throw new AppError('Review not found', 404);

    await db('product_reviews')
      .where('id', id)
      .update({
        seller_response: response,
        seller_response_date: db.fn.now(),
        updated_at: db.fn.now()
      });

    const updated = await db('product_reviews').where('id', id).first();
    successResponse(res, { review: updated }, 'Response added successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get review statistics
 * @route   GET /api/vendor/reviews/stats
 * @access  Private/Vendor
 */
exports.getReviewStats = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    // Total reviews
    const [{ total_reviews }] = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .count('* as total_reviews');

    // Average rating
    const [{ avg_rating }] = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .avg('r.rating as avg_rating');

    // Rating distribution
    const ratingDistribution = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .select('r.rating')
      .count('* as count')
      .groupBy('r.rating')
      .orderBy('r.rating', 'desc');

    // Pending responses
    const [{ pending_responses }] = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .whereNull('r.seller_response')
      .count('* as pending_responses');

    // Response rate
    const [{ responded }] = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .whereNotNull('r.seller_response')
      .count('* as responded');

    const responseRate = total_reviews > 0 ? ((responded / total_reviews) * 100).toFixed(2) : 0;

    // Recent reviews
    const recentReviews = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('users as u', 'r.customer_id', 'u.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .select(
        'r.id',
        'r.rating',
        'r.comment',
        'r.created_at',
        'p.name as product_name',
        'u.first_name',
        'u.last_name'
      )
      .orderBy('r.created_at', 'desc')
      .limit(5);

    successResponse(res, {
      total_reviews: parseInt(total_reviews) || 0,
      average_rating: parseFloat(avg_rating) || 0,
      rating_distribution: ratingDistribution,
      pending_responses: parseInt(pending_responses) || 0,
      response_rate: parseFloat(responseRate),
      recent_reviews: recentReviews
    }, 'Review statistics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get pending responses
 * @route   GET /api/vendor/reviews/pending
 * @access  Private/Vendor
 */
exports.getPendingResponses = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    const pendingReviews = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('users as u', 'r.customer_id', 'u.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('r.status', 'published')
      .whereNull('r.seller_response')
      .select(
        'r.id',
        'r.rating',
        'r.comment',
        'r.created_at',
        'p.id as product_id',
        'p.name as product_name',
        'p.images as product_images',
        'u.first_name',
        'u.last_name'
      )
      .orderBy('r.created_at', 'desc');

    // Mapper les résultats pour extraire la première image du tableau
    const mappedPendingReviews = pendingReviews.map(review => {
      let productImage = null;
      if (review.product_images) {
        const images = typeof review.product_images === 'string' ? JSON.parse(review.product_images) : review.product_images;
        productImage = Array.isArray(images) && images.length > 0 ? images[0] : null;
      }
      return {
        ...review,
        product_image: productImage,
        product_images: undefined // Supprimer le champ original
      };
    });

    successResponse(res, { reviews: mappedPendingReviews }, 'Pending responses retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete vendor response
 * @route   DELETE /api/vendor/reviews/:id/response
 * @access  Private/Vendor
 */
exports.deleteResponse = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    // Verify review belongs to vendor's product
    const review = await db('product_reviews as r')
      .join('products as p', 'r.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('r.id', id)
      .where('s.owner_id', vendorId)
      .first('r.*');

    if (!review) throw new AppError('Review not found', 404);

    await db('product_reviews')
      .where('id', id)
      .update({
        seller_response: null,
        seller_response_date: null,
        updated_at: db.fn.now()
      });

    successResponse(res, null, 'Response deleted successfully');
  } catch (error) {
    next(error);
  }
};
