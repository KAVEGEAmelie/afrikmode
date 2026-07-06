/**
 * Routes pour la gestion marketing des vendeurs
 * Permet aux vendeurs de créer et gérer leurs promotions et campagnes marketing
 */

const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();

const vendorMarketingController = require('../controllers/vendorMarketingController');

// Note: L'authentification et le rôle vendeur sont déjà gérés au niveau du routeur principal

/**
 * ============================================================
 * CAMPAIGNS (CAMPAGNES MARKETING)
 * ============================================================
 */

/**
 * @route   GET /api/vendor/marketing/campaigns
 * @desc    Récupérer les campagnes marketing du vendeur
 * @access  Private (Vendor)
 */
router.get('/campaigns', [
  query('status')
    .optional()
    .isIn(['active', 'scheduled', 'expired', 'paused'])
    .withMessage('Statut invalide'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être entre 1 et 100')
], vendorMarketingController.getCampaigns);

/**
 * @route   POST /api/vendor/marketing/campaigns
 * @desc    Créer une nouvelle campagne marketing
 * @access  Private (Vendor)
 */
router.post('/campaigns', [
  body('name')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Le nom doit contenir entre 3 et 200 caractères'),
  
  body('type')
    .isIn(['percentage', 'fixed', 'shipping', 'bundle', 'flash'])
    .withMessage('Type de promotion invalide'),
  
  body('value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('La valeur doit être un nombre positif'),
  
  body('code')
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[A-Z0-9_-]+$/)
    .withMessage('Le code ne peut contenir que des lettres majuscules, chiffres, tirets et underscores'),
  
  body('start_date')
    .isISO8601()
    .withMessage('Date de début invalide'),
  
  body('end_date')
    .isISO8601()
    .withMessage('Date de fin invalide')
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.start_date)) {
        throw new Error('La date de fin doit être postérieure à la date de début');
      }
      return true;
    }),
  
  body('usage_limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La limite d\'utilisation doit être un entier positif'),
  
  body('min_purchase')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Le montant minimum d\'achat doit être positif'),
  
  body('products')
    .optional()
    .isArray()
    .withMessage('Les produits doivent être un tableau'),
  
  body('categories')
    .optional()
    .isArray()
    .withMessage('Les catégories doivent être un tableau')
], vendorMarketingController.createCampaign);

/**
 * @route   GET /api/vendor/marketing/campaigns/:id
 * @desc    Récupérer une campagne spécifique
 * @access  Private (Vendor)
 */
router.get('/campaigns/:id', [
  param('id')
    .isUUID()
    .withMessage('ID de campagne invalide')
], vendorMarketingController.getCampaignById);

/**
 * @route   PUT /api/vendor/marketing/campaigns/:id
 * @desc    Mettre à jour une campagne
 * @access  Private (Vendor)
 */
router.put('/campaigns/:id', [
  param('id')
    .isUUID()
    .withMessage('ID de campagne invalide'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Le nom doit contenir entre 3 et 200 caractères'),
  
  body('value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('La valeur doit être un nombre positif'),
  
  body('start_date')
    .optional()
    .isISO8601()
    .withMessage('Date de début invalide'),
  
  body('end_date')
    .optional()
    .isISO8601()
    .withMessage('Date de fin invalide'),
  
  body('usage_limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La limite d\'utilisation doit être un entier positif'),
  
  body('min_purchase')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Le montant minimum d\'achat doit être positif')
], vendorMarketingController.updateCampaign);

/**
 * @route   PATCH /api/vendor/marketing/campaigns/:id/toggle
 * @desc    Activer/Désactiver une campagne
 * @access  Private (Vendor)
 */
router.patch('/campaigns/:id/toggle', [
  param('id')
    .isUUID()
    .withMessage('ID de campagne invalide')
], vendorMarketingController.toggleCampaignStatus);

/**
 * @route   DELETE /api/vendor/marketing/campaigns/:id
 * @desc    Supprimer une campagne
 * @access  Private (Vendor)
 */
router.delete('/campaigns/:id', [
  param('id')
    .isUUID()
    .withMessage('ID de campagne invalide')
], vendorMarketingController.deleteCampaign);

/**
 * @route   GET /api/vendor/marketing/campaigns/:id/stats
 * @desc    Obtenir les statistiques d'une campagne
 * @access  Private (Vendor)
 */
router.get('/campaigns/:id/stats', [
  param('id')
    .isUUID()
    .withMessage('ID de campagne invalide')
], vendorMarketingController.getCampaignStats);

/**
 * ============================================================
 * COUPONS (CODES PROMO)
 * ============================================================
 */

/**
 * @route   GET /api/vendor/marketing/coupons
 * @desc    Récupérer les coupons du vendeur
 * @access  Private (Vendor)
 */
router.get('/coupons', [
  query('status')
    .optional()
    .isIn(['active', 'scheduled', 'expired', 'paused'])
    .withMessage('Statut invalide'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être entre 1 et 100')
], vendorMarketingController.getCoupons);

/**
 * @route   POST /api/vendor/marketing/coupons
 * @desc    Créer un nouveau coupon
 * @access  Private (Vendor)
 */
router.post('/coupons', [
  body('name')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Le nom doit contenir entre 3 et 200 caractères'),
  
  body('code')
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[A-Z0-9_-]+$/)
    .withMessage('Le code ne peut contenir que des lettres majuscules, chiffres, tirets et underscores'),
  
  body('type')
    .isIn(['percentage', 'fixed'])
    .withMessage('Type de coupon invalide'),
  
  body('value')
    .isFloat({ min: 0 })
    .withMessage('La valeur doit être un nombre positif'),
  
  body('start_date')
    .isISO8601()
    .withMessage('Date de début invalide'),
  
  body('end_date')
    .isISO8601()
    .withMessage('Date de fin invalide'),
  
  body('usage_limit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La limite d\'utilisation doit être un entier positif'),
  
  body('min_purchase')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Le montant minimum d\'achat doit être positif')
], vendorMarketingController.createCoupon);

/**
 * @route   PATCH /api/vendor/marketing/coupons/:id/toggle
 * @desc    Activer/Désactiver un coupon
 * @access  Private (Vendor)
 */
router.patch('/coupons/:id/toggle', [
  param('id')
    .isUUID()
    .withMessage('ID de coupon invalide')
], vendorMarketingController.toggleCouponStatus);

/**
 * @route   DELETE /api/vendor/marketing/coupons/:id
 * @desc    Supprimer un coupon
 * @access  Private (Vendor)
 */
router.delete('/coupons/:id', [
  param('id')
    .isUUID()
    .withMessage('ID de coupon invalide')
], vendorMarketingController.deleteCoupon);

/**
 * ============================================================
 * STATISTIQUES GLOBALES
 * ============================================================
 */

/**
 * @route   GET /api/vendor/marketing/stats
 * @desc    Obtenir les statistiques marketing globales du vendeur
 * @access  Private (Vendor)
 */
router.get('/stats', vendorMarketingController.getMarketingStats);

module.exports = router;
