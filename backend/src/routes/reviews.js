const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { imageUpload } = require('../middleware/upload');

/**
 * @route   POST /api/reviews
 * @desc    Créer un nouvel avis
 * @access  Private (clients uniquement, conformément au cahier des charges)
 */
router.post('/', requireAuth, requireRole('customer'), imageUpload.array('images', 5), reviewController.createReview);

/**
 * @route   GET /api/reviews/product/:productId
 * @desc    Récupérer tous les avis d'un produit
 * @access  Public
 */
router.get('/product/:productId', reviewController.getProductReviews);

/**
 * @route   GET /api/reviews/product/:productId/stats
 * @desc    Récupérer les statistiques d'avis d'un produit
 * @access  Public
 */
router.get('/product/:productId/stats', reviewController.getProductStats);

/**
 * @route   GET /api/reviews/my-reviews
 * @desc    Récupérer les avis de l'utilisateur connecté
 * @access  Private
 */
router.get('/my-reviews', requireAuth, reviewController.getMyReviews);

/**
 * @route   PUT /api/reviews/:id
 * @desc    Mettre à jour un avis
 * @access  Private (propriétaire seulement)
 */
router.put('/:id', requireAuth, reviewController.updateReview);

/**
 * @route   DELETE /api/reviews/:id
 * @desc    Supprimer un avis
 * @access  Private (propriétaire seulement)
 */
router.delete('/:id', requireAuth, reviewController.deleteReview);

/**
 * @route   POST /api/reviews/:id/helpful
 * @desc    Marquer un avis comme utile/pas utile
 * @access  Private
 */
router.post('/:id/helpful', requireAuth, reviewController.markReviewHelpful);

/**
 * @route   POST /api/reviews/:id/report
 * @desc    Signaler un avis inapproprié
 * @access  Private
 */
router.post('/:id/report', requireAuth, reviewController.reportReview);

module.exports = router;
