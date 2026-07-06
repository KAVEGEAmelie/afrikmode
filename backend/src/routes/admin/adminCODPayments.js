/**
 * Routes Admin pour la gestion des paiements COD
 */

const express = require('express');
const router = express.Router();
const codPaymentController = require('../../controllers/codPaymentController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');

// Appliquer les middlewares d'authentification
router.use(requireAuth);
router.use(requireAdminRole);

/**
 * @route GET /api/admin/cod-payments/debts
 * @desc Récupérer toutes les dettes COD (toutes boutiques)
 * @access Admin
 */
router.get('/debts', codPaymentController.getAllCODDebts);

/**
 * @route POST /api/admin/cod-payments/debts/:debtId/mark-paid
 * @desc Marquer une dette comme payée manuellement
 * @access Admin
 */
router.post('/debts/:debtId/mark-paid', codPaymentController.markDebtAsPaid);

module.exports = router;
