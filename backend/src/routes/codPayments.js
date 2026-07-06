/**
 * Routes pour la gestion des paiements à la livraison (Cash on Delivery)
 */

const express = require('express');
const router = express.Router();
const codPaymentController = require('../controllers/codPaymentController');
const { requireAuth, requireRole } = require('../middleware/auth');

/**
 * @route POST /api/cod-payments/:orderId/collect
 * @desc Enregistrer la collecte d'un paiement COD
 * @access Vendor
 */
router.post(
  '/:orderId/collect',
  requireAuth,
  requireRole(['vendor', 'admin']),
  codPaymentController.recordCODCollection
);

/**
 * @route GET /api/cod-payments/debts
 * @desc Récupérer les dettes COD du vendeur
 * @access Vendor
 */
router.get(
  '/debts',
  requireAuth,
  requireRole(['vendor', 'admin']),
  codPaymentController.getVendorDebts
);

/**
 * @route POST /api/cod-payments/debts/:debtId/pay
 * @desc Payer une commission due
 * @access Vendor
 */
router.post(
  '/debts/:debtId/pay',
  requireAuth,
  requireRole(['vendor', 'admin']),
  codPaymentController.payCommission
);

module.exports = router;
