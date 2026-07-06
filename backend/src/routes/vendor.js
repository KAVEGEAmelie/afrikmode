/**
 * Routes pour les fonctionnalités vendeur
 * Permet aux vendeurs de gérer leurs avis, produits, commandes, etc.
 */

const express = require('express');
const router = express.Router();
const { requireVendorRole } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

// Note: authenticateToken est déjà appliqué au niveau du routeur principal dans index.js

/**
 * ============================================================
 * AVIS & COMMENTAIRES
 * ============================================================
 */

/**
 * @route   GET /api/vendor/reviews
 * @desc    Récupérer tous les avis des produits du vendeur
 * @access  Private (Vendor)
 */
router.get('/reviews', requireVendorRole, reviewController.getVendorReviews);

/**
 * @route   POST /api/vendor/reviews/:reviewId/reply
 * @desc    Répondre à un avis client
 * @access  Private (Vendor)
 */
router.post('/reviews/:reviewId/reply', requireVendorRole, reviewController.replyToReview);

module.exports = router;
