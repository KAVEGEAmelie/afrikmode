/**
 * Contrôleur pour la gestion des paiements à la livraison (Cash on Delivery)
 */

const asyncHandler = require('express-async-handler');
const codPaymentService = require('../services/codPaymentService');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { commonErrors } = require('../middleware/errorHandler');

/**
 * Enregistrer un paiement COD collecté
 * POST /api/cod-payments/:orderId/collect
 * @access Vendor only
 */
const recordCODCollection = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const vendorId = req.user.id;
  const { amount, notes } = req.body;
  
  const result = await codPaymentService.recordCODPayment(orderId, vendorId, {
    amount,
    notes
  });
  
  successResponse(res, result, 'Paiement COD enregistré avec succès');
});

/**
 * Enregistrer le paiement de la commission par le vendeur
 * POST /api/cod-payments/debts/:debtId/pay
 * @access Vendor only
 */
const payCommission = asyncHandler(async (req, res) => {
  const { debtId } = req.params;
  const vendorId = req.user.id;
  const { method, reference, notes } = req.body;
  
  const result = await codPaymentService.recordCommissionPayment(debtId, vendorId, {
    method,
    reference,
    notes
  });
  
  successResponse(res, result, 'Commission payée avec succès');
});

/**
 * Récupérer les dettes COD d'un vendeur
 * GET /api/cod-payments/debts
 * @access Vendor only
 */
const getVendorDebts = asyncHandler(async (req, res) => {
  const vendorId = req.user.id;
  const { status } = req.query;
  
  const result = await codPaymentService.getVendorCODDebts(vendorId, status);
  
  successResponse(res, result, 'Dettes COD récupérées');
});

/**
 * Récupérer toutes les dettes COD (Admin)
 * GET /api/admin/cod-payments/debts
 * @access Admin only
 */
const getAllCODDebts = asyncHandler(async (req, res) => {
  const { status, vendor_id } = req.query;
  
  let query = require('../config/database')('vendor_cod_debts as vcd')
    .select([
      'vcd.*',
      'o.order_number',
      'o.customer_name',
      'u.first_name as vendor_first_name',
      'u.last_name as vendor_last_name',
      'u.email as vendor_email',
      's.store_name'
    ])
    .leftJoin('orders as o', 'vcd.order_id', 'o.id')
    .leftJoin('users as u', 'vcd.vendor_id', 'u.id')
    .leftJoin('stores as s', 'u.id', 's.vendor_id')
    .orderBy('vcd.created_at', 'desc');
  
  if (status) {
    query = query.where('vcd.status', status);
  }
  
  if (vendor_id) {
    query = query.where('vcd.vendor_id', vendor_id);
  }
  
  const debts = await query;
  
  // Statistiques globales
  const db = require('../config/database');
  const stats = await db('vendor_cod_debts')
    .select(
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_pending', ['pending']),
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_overdue', ['overdue']),
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_paid', ['paid']),
      db.raw('COUNT(CASE WHEN status = ? THEN 1 END) as count_pending', ['pending']),
      db.raw('COUNT(CASE WHEN status = ? THEN 1 END) as count_overdue', ['overdue'])
    )
    .first();
  
  successResponse(res, {
    debts,
    stats: {
      totalPending: parseFloat(stats.total_pending || 0),
      totalOverdue: parseFloat(stats.total_overdue || 0),
      totalPaid: parseFloat(stats.total_paid || 0),
      countPending: parseInt(stats.count_pending || 0),
      countOverdue: parseInt(stats.count_overdue || 0)
    }
  }, 'Dettes COD récupérées');
});

/**
 * Marquer une dette comme payée (Admin)
 * POST /api/admin/cod-payments/debts/:debtId/mark-paid
 * @access Admin only
 */
const markDebtAsPaid = asyncHandler(async (req, res) => {
  const { debtId } = req.params;
  const { method, reference, notes } = req.body;
  
  const db = require('../config/database');
  
  const debt = await db('vendor_cod_debts')
    .where({ id: debtId })
    .first();
  
  if (!debt) {
    throw commonErrors.notFound('Dette');
  }
  
  if (debt.status === 'paid') {
    throw commonErrors.badRequest('Cette dette a déjà été payée');
  }
  
  await db('vendor_cod_debts')
    .where({ id: debtId })
    .update({
      status: 'paid',
      paid_at: db.fn.now(),
      payment_method: method || 'manual',
      payment_reference: reference || `ADMIN-${Date.now()}`,
      payment_notes: notes || 'Marqué comme payé par admin'
    });
  
  successResponse(res, { debtId }, 'Dette marquée comme payée');
});

module.exports = {
  recordCODCollection,
  payCommission,
  getVendorDebts,
  getAllCODDebts,
  markDebtAsPaid
};
