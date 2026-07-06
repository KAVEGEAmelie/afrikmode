/**
 * Contrôleur pour la gestion du paiement à la livraison côté vendeur
 */

const { asyncHandler, commonErrors } = require('../../middleware/errorHandler');
const cashOnDeliveryService = require('../../services/cashOnDeliveryService');
const db = require('../../config/database');

/**
 * Marquer qu'un paiement cash a été collecté à la livraison
 * POST /api/vendor/orders/:id/collect-cash
 */
const collectCashPayment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes, proofImage } = req.body;
  const vendorId = req.user.id;
  
  // Vérifier que la commande existe et appartient au vendeur
  const order = await db('orders as o')
    .select(['o.*', 's.owner_id as vendor_id'])
    .leftJoin('stores as s', 'o.store_id', 's.id')
    .where('o.id', id)
    .first();
  
  if (!order) {
    throw commonErrors.notFound('Commande introuvable');
  }
  
  if (order.vendor_id !== vendorId) {
    throw commonErrors.forbidden('Cette commande ne vous appartient pas');
  }
  
  if (order.status !== 'delivered') {
    throw commonErrors.badRequest('Le paiement ne peut être collecté qu\'après livraison');
  }
  
  const result = await cashOnDeliveryService.markCashCollected(id, vendorId, {
    notes,
    proofImage
  });
  
  res.json({
    success: true,
    message: 'Paiement cash enregistré avec succès',
    data: result
  });
});

/**
 * Reverser la commission à la plateforme
 * POST /api/vendor/obligations/:orderId/remit
 */
const remitCommission = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { paymentMethod, paymentReference, paymentProof } = req.body;
  const vendorId = req.user.id;
  
  const result = await cashOnDeliveryService.remitPlatformCommission(vendorId, orderId, {
    paymentMethod,
    paymentReference,
    paymentProof
  });
  
  res.json({
    success: true,
    message: 'Commission reversée avec succès',
    data: result
  });
});

/**
 * Récupérer les obligations de paiement en attente du vendeur
 * GET /api/vendor/obligations
 */
const getPendingObligations = asyncHandler(async (req, res) => {
  const vendorId = req.user.id;
  
  const obligations = await cashOnDeliveryService.getPendingObligations(vendorId);
  
  // Calculer le total dû
  const totalDue = obligations.reduce((sum, obl) => sum + parseFloat(obl.amount_to_remit), 0);
  
  res.json({
    success: true,
    data: {
      obligations,
      summary: {
        total_pending: obligations.length,
        total_amount_due: totalDue,
        currency: 'FCFA'
      }
    }
  });
});

/**
 * Récupérer le résumé des paiements cash pour le vendeur
 * GET /api/vendor/cash-summary
 */
const getCashSummary = asyncHandler(async (req, res) => {
  const vendorId = req.user.id;
  
  // Récupérer toutes les commandes cash du vendeur
  const cashOrders = await db('orders as o')
    .select([
      'o.id',
      'o.order_number',
      'o.total_amount',
      'o.payment_status',
      'o.status',
      'o.created_at',
      'o.payment_collected_at'
    ])
    .leftJoin('stores as s', 'o.store_id', 's.id')
    .where('s.owner_id', vendorId)
    .where('o.payment_method', 'cash_on_delivery')
    .orderBy('o.created_at', 'desc');
  
  // Statistiques
  const stats = {
    total_cash_orders: cashOrders.length,
    collected: cashOrders.filter(o => o.payment_status === 'paid').length,
    pending: cashOrders.filter(o => o.payment_status === 'pending').length,
    total_collected: cashOrders
      .filter(o => o.payment_status === 'paid')
      .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
  };
  
  // Obligations en attente
  const obligations = await cashOnDeliveryService.getPendingObligations(vendorId);
  const totalDue = obligations.reduce((sum, obl) => sum + parseFloat(obl.amount_to_remit), 0);
  
  res.json({
    success: true,
    data: {
      statistics: stats,
      pending_remittance: {
        count: obligations.length,
        total_amount: totalDue
      },
      recent_orders: cashOrders.slice(0, 10)
    }
  });
});

module.exports = {
  collectCashPayment,
  remitCommission,
  getPendingObligations,
  getCashSummary
};
