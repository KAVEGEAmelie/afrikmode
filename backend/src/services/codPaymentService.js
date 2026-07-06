/**
 * Service de gestion des paiements à la livraison (Cash on Delivery)
 * Gère le flux spécifique COD où le vendeur collecte l'argent puis reverse la commission
 */

const db = require('../config/database');
const NotificationHelpers = require('./notificationHelpers');

const getStoreVendorUserId = (store) => store?.vendor_id || store?.owner_id;

/**
 * Enregistrer un paiement COD collecté par le vendeur
 * Appelé quand le vendeur confirme avoir reçu le paiement cash du client
 * 
 * @param {string} orderId - ID de la commande
 * @param {string} vendorId - ID du vendeur
 * @param {object} paymentDetails - Détails du paiement (amount, notes, etc.)
 * @returns {object} - Résultat de l'enregistrement
 */
const recordCODPayment = async (orderId, vendorId, paymentDetails = {}) => {
  const trx = await db.transaction();
  
  try {
    // Récupérer la commande
    const order = await trx('orders')
      .where({ id: orderId })
      .first();
    
    if (!order) {
      throw new Error('Commande introuvable');
    }
    
    if (order.payment_method !== 'cash_on_delivery') {
      throw new Error('Cette commande n\'est pas un paiement à la livraison');
    }
    
    if (order.payment_status === 'paid') {
      throw new Error('Le paiement a déjà été enregistré');
    }
    
    // Vérifier que la commande a été livrée
    if (order.status !== 'delivered') {
      throw new Error('La commande doit être livrée avant d\'enregistrer le paiement');
    }
    
    // Vérifier que le vendeur appartient bien à cette commande
    const store = await trx('stores')
      .where({ id: order.store_id })
      .first();
    
    if (!store || getStoreVendorUserId(store) !== vendorId) {
      throw new Error('Vous n\'êtes pas autorisé à enregistrer ce paiement');
    }
    
    const { amount, notes } = paymentDetails;
    const paymentAmount = amount || order.total_amount;
    
    // Calculer la commission (10%)
    const COMMISSION_RATE = 0.10;
    const platformCommission = paymentAmount * COMMISSION_RATE;
    const vendorAmount = paymentAmount - platformCommission;
    
    // Mettre à jour le statut de paiement de la commande
    await trx('orders')
      .where({ id: orderId })
      .update({
        payment_status: 'paid',
        cod_collected_at: trx.fn.now(),
        cod_collected_by: vendorId,
        cod_amount_collected: paymentAmount,
        cod_collection_notes: notes || null,
        updated_at: trx.fn.now()
      });
    
    // Créer un enregistrement dans payments
    await trx('payments').insert({
      order_id: orderId,
      payment_method: 'cash_on_delivery',
      amount: paymentAmount,
      currency: 'XOF',
      status: 'completed',
      payment_reference: `COD-${order.order_number}-${Date.now()}`,
      provider_response: JSON.stringify({
        collected_by: vendorId,
        collected_at: new Date(),
        notes: notes
      }),
      created_at: trx.fn.now(),
      completed_at: trx.fn.now()
    });
    
    // Créer une dette pour le vendeur (il doit reverser la commission)
    await trx('vendor_cod_debts').insert({
      vendor_id: vendorId,
      order_id: orderId,
      total_collected: paymentAmount,
      platform_commission: platformCommission,
      vendor_amount: vendorAmount,
      status: 'pending', // pending, paid, overdue
      due_date: trx.raw("NOW() + INTERVAL '7 days'"), // 7 jours pour payer la commission
      created_at: trx.fn.now()
    });
    
    await trx.commit();
    
    // Notifier l'admin qu'un paiement COD a été collecté
    NotificationHelpers.sendCODPaymentCollectedNotification(
      vendorId,
      {
        order_number: order.order_number,
        amount: paymentAmount,
        commission: platformCommission,
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    ).catch(err => console.error('Erreur notification COD:', err));
    
    return {
      success: true,
      orderId,
      orderNumber: order.order_number,
      amountCollected: paymentAmount,
      platformCommission,
      vendorAmount,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };
    
  } catch (error) {
    await trx.rollback();
    throw error;
  }
};

/**
 * Enregistrer le paiement de la commission par le vendeur
 * Appelé quand le vendeur reverse la commission à la plateforme
 * 
 * @param {string} debtId - ID de la dette
 * @param {string} vendorId - ID du vendeur
 * @param {object} paymentDetails - Détails du paiement (method, reference, etc.)
 */
const recordCommissionPayment = async (debtId, vendorId, paymentDetails = {}) => {
  const trx = await db.transaction();
  
  try {
    // Récupérer la dette
    const debt = await trx('vendor_cod_debts')
      .where({ id: debtId })
      .first();
    
    if (!debt) {
      throw new Error('Dette introuvable');
    }
    
    if (debt.vendor_id !== vendorId) {
      throw new Error('Cette dette ne vous appartient pas');
    }
    
    if (debt.status === 'paid') {
      throw new Error('Cette commission a déjà été payée');
    }
    
    const { method, reference, notes } = paymentDetails;
    
    // Mettre à jour la dette
    await trx('vendor_cod_debts')
      .where({ id: debtId })
      .update({
        status: 'paid',
        paid_at: trx.fn.now(),
        payment_method: method || 'tmoney',
        payment_reference: reference || `PAY-${Date.now()}`,
        payment_notes: notes || null
      });
    
    // Créer l'historique de paiement de commission
    await trx('vendor_commission_payments').insert({
      vendor_id: vendorId,
      debt_id: debtId,
      order_id: debt.order_id,
      amount: debt.platform_commission,
      payment_method: method || 'tmoney',
      payment_reference: reference,
      status: 'completed',
      created_at: trx.fn.now()
    });
    
    await trx.commit();
    
    // Notifier l'admin
    NotificationHelpers.sendCommissionPaymentReceivedNotification(
      vendorId,
      {
        amount: debt.platform_commission,
        order_id: debt.order_id,
        payment_reference: reference
      }
    ).catch(err => console.error('Erreur notification paiement commission:', err));
    
    return {
      success: true,
      debtId,
      amountPaid: debt.platform_commission,
      paidAt: new Date()
    };
    
  } catch (error) {
    await trx.rollback();
    throw error;
  }
};

/**
 * Récupérer les dettes COD d'un vendeur
 */
const getVendorCODDebts = async (vendorId, status = null) => {
  let query = db('vendor_cod_debts as vcd')
    .select([
      'vcd.id',
      'vcd.order_id',
      'vcd.total_collected',
      'vcd.platform_commission',
      'vcd.vendor_amount',
      'vcd.status',
      'vcd.due_date',
      'vcd.paid_at',
      'vcd.payment_method',
      'vcd.payment_reference',
      'vcd.created_at',
      'o.order_number',
      'o.customer_name'
    ])
    .leftJoin('orders as o', 'vcd.order_id', 'o.id')
    .where('vcd.vendor_id', vendorId)
    .orderBy('vcd.created_at', 'desc');
  
  if (status) {
    query = query.where('vcd.status', status);
  }
  
  const debts = await query;
  
  // Calculer le total des dettes en attente
  const summary = await db('vendor_cod_debts')
    .where({ vendor_id: vendorId })
    .select(
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_pending', ['pending']),
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_overdue', ['overdue']),
      db.raw('SUM(CASE WHEN status = ? THEN platform_commission ELSE 0 END) as total_paid', ['paid'])
    )
    .first();
  
  return {
    debts,
    summary: {
      totalPending: parseFloat(summary.total_pending || 0),
      totalOverdue: parseFloat(summary.total_overdue || 0),
      totalPaid: parseFloat(summary.total_paid || 0)
    }
  };
};

/**
 * Marquer les dettes en retard comme "overdue"
 * À exécuter quotidiennement via un cron job
 */
const markOverdueDebts = async () => {
  const result = await db('vendor_cod_debts')
    .where('status', 'pending')
    .where('due_date', '<', db.fn.now())
    .update({
      status: 'overdue',
      updated_at: db.fn.now()
    });
  
  console.log(`${result} dettes marquées comme en retard`);
  return result;
};

module.exports = {
  recordCODPayment,
  recordCommissionPayment,
  getVendorCODDebts,
  markOverdueDebts
};
