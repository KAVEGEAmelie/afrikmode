/**
 * Service de gestion du paiement à la livraison (Cash on Delivery)
 * Gère le flux spécial où le vendeur collecte l'argent puis le reverse à la plateforme
 */

const db = require('../config/database');
const NotificationHelpers = require('./notificationHelpers');
const { calculateCommission } = require('./vendorPayoutService');

const getStoreVendorUserId = (store) => store?.vendor_id || store?.owner_id;

/**
 * Marquer qu'un paiement cash a été collecté par le vendeur à la livraison
 * @param {string} orderId - ID de la commande
 * @param {string} vendorId - ID du vendeur qui a collecté l'argent
 * @param {object} data - Données de la collecte
 */
const markCashCollected = async (orderId, vendorId, data = {}) => {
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
      throw new Error('Cette commande n\'est pas en paiement à la livraison');
    }
    
    if (order.payment_status === 'paid') {
      throw new Error('Le paiement a déjà été enregistré');
    }
    
    // Vérifier que le vendeur appartient bien à la boutique de la commande
    const store = await trx('stores')
      .where({ id: order.store_id })
      .first();
    
    if (!store || getStoreVendorUserId(store) !== vendorId) {
      throw new Error('Vous n\'êtes pas autorisé à collecter ce paiement');
    }
    
    // Mettre à jour la commande
    await trx('orders')
      .where({ id: orderId })
      .update({
        payment_status: 'paid',
        payment_collected_at: trx.fn.now(),
        payment_collected_by: vendorId,
        cash_collection_notes: data.notes || null,
        updated_at: trx.fn.now()
      });
    
    // Créer un enregistrement de paiement
    await trx('payments')
      .insert({
        order_id: orderId,
        amount: order.total_amount,
        payment_method: 'cash_on_delivery',
        status: 'completed',
        transaction_id: `CASH-${orderId}-${Date.now()}`,
        provider_response: JSON.stringify({
          collected_by: vendorId,
          collected_at: new Date(),
          notes: data.notes,
          proof_image: data.proofImage || null
        }),
        created_at: trx.fn.now(),
        completed_at: trx.fn.now()
      });
    
    // Calculer la commission
    const { vendorAmount, platformCommission } = calculateCommission(order.total_amount);
    
    // Créer une dette du vendeur envers la plateforme
    // Le vendeur doit reverser la commission + le montant de la commande
    await trx('vendor_payment_obligations')
      .insert({
        vendor_id: vendorId,
        order_id: orderId,
        total_collected: order.total_amount,
        platform_share: platformCommission,
        vendor_share: vendorAmount,
        amount_to_remit: platformCommission, // Vendeur doit reverser seulement la commission
        status: 'pending',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours pour payer
        created_at: trx.fn.now()
      });
    
    // Mettre à jour le solde du vendeur
    // On crédite directement available_balance car il a l'argent en main
    let vendorBalance = await trx('vendor_balances')
      .where({ vendor_id: vendorId })
      .first();
    
    if (!vendorBalance) {
      [vendorBalance] = await trx('vendor_balances')
        .insert({
          vendor_id: vendorId,
          available_balance: vendorAmount,
          pending_balance: 0,
          reserved_balance: 0,
          total_earnings: vendorAmount,
          total_withdrawn: 0,
          total_commission_paid: platformCommission,
          currency: 'XOF'
        })
        .returning('*');
    } else {
      await trx('vendor_balances')
        .where({ vendor_id: vendorId })
        .increment('available_balance', vendorAmount)
        .increment('total_earnings', vendorAmount)
        .increment('total_commission_paid', platformCommission);
    }
    
    // Créer une transaction dans l'historique
    await trx('vendor_balance_transactions')
      .insert({
        vendor_id: vendorId,
        transaction_type: 'cash_on_delivery_payment',
        amount: vendorAmount,
        balance_after: parseFloat(vendorBalance.available_balance) + vendorAmount,
        currency: 'FCFA',
        reference_type: 'order',
        reference_id: orderId,
        description: `Paiement cash collecté - Commande ${order.order_number} (90%)`,
        status: 'completed',
        metadata: JSON.stringify({
          order_number: order.order_number,
          total_collected: order.total_amount,
          vendor_amount: vendorAmount,
          platform_commission: platformCommission,
          commission_rate: 0.10,
          collection_notes: data.notes
        })
      });
    
    await trx.commit();
    
    // Envoyer notifications
    try {
      // Notifier le client que le paiement a été reçu
      await NotificationHelpers.sendCashPaymentReceivedNotification(
        order.customer_id,
        {
          order_number: order.order_number,
          amount: order.total_amount
        }
      );
      
      // Notifier le vendeur de sa part
      await NotificationHelpers.sendVendorCashCollectionNotification(
        vendorId,
        {
          order_number: order.order_number,
          total_collected: order.total_amount,
          vendor_amount: vendorAmount,
          commission_to_remit: platformCommission,
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }
      );
    } catch (notifError) {
      console.error('Erreur envoi notifications cash collection:', notifError);
    }
    
    return {
      success: true,
      totalCollected: order.total_amount,
      vendorAmount,
      platformCommission,
      message: 'Paiement cash enregistré avec succès'
    };
    
  } catch (error) {
    await trx.rollback();
    console.error('Erreur markCashCollected:', error);
    throw error;
  }
};

/**
 * Vendeur reverse la commission à la plateforme
 * @param {string} vendorId - ID du vendeur
 * @param {string} orderId - ID de la commande
 * @param {object} data - Données du versement
 */
const remitPlatformCommission = async (vendorId, orderId, data = {}) => {
  const trx = await db.transaction();
  
  try {
    // Récupérer l'obligation de paiement
    const obligation = await trx('vendor_payment_obligations')
      .where({ vendor_id: vendorId, order_id: orderId })
      .first();
    
    if (!obligation) {
      throw new Error('Aucune obligation de paiement trouvée');
    }
    
    if (obligation.status === 'paid') {
      throw new Error('Cette commission a déjà été payée');
    }
    
    // Marquer l'obligation comme payée
    await trx('vendor_payment_obligations')
      .where({ id: obligation.id })
      .update({
        status: 'paid',
        paid_at: trx.fn.now(),
        payment_method: data.paymentMethod || 'mobile_money',
        payment_reference: data.paymentReference || null,
        payment_proof: data.paymentProof || null
      });
    
    // Créer un enregistrement de transaction plateforme
    await trx('platform_revenue_transactions')
      .insert({
        source_type: 'commission',
        source_id: orderId,
        vendor_id: vendorId,
        amount: obligation.platform_share,
        transaction_type: 'commission_remittance',
        status: 'completed',
        payment_method: data.paymentMethod || 'mobile_money',
        reference: data.paymentReference,
        description: `Commission sur paiement cash - Commande ${orderId}`,
        created_at: trx.fn.now()
      });
    
    await trx.commit();
    
    // Notifier le vendeur
    try {
      await NotificationHelpers.sendCommissionPaidConfirmation(
        vendorId,
        {
          amount: obligation.platform_share,
          order_id: orderId
        }
      );
    } catch (notifError) {
      console.error('Erreur notification commission payée:', notifError);
    }
    
    return {
      success: true,
      amount: obligation.platform_share,
      message: 'Commission reversée avec succès'
    };
    
  } catch (error) {
    await trx.rollback();
    console.error('Erreur remitPlatformCommission:', error);
    throw error;
  }
};

/**
 * Récupérer les obligations de paiement en attente d'un vendeur
 * @param {string} vendorId - ID du vendeur
 */
const getPendingObligations = async (vendorId) => {
  const obligations = await db('vendor_payment_obligations as vpo')
    .select([
      'vpo.*',
      'o.order_number',
      'o.total_amount',
      'o.created_at as order_date'
    ])
    .leftJoin('orders as o', 'vpo.order_id', 'o.id')
    .where('vpo.vendor_id', vendorId)
    .where('vpo.status', 'pending')
    .orderBy('vpo.due_date', 'asc');
  
  return obligations;
};

/**
 * Vérifier et marquer les obligations en retard
 * Appelé par un cron job quotidien
 */
const checkOverdueObligations = async () => {
  const now = new Date();
  
  const overdueObligations = await db('vendor_payment_obligations')
    .where('status', 'pending')
    .where('due_date', '<', now)
    .update({
      status: 'overdue',
      overdue_since: now
    })
    .returning('*');
  
  // Notifier les vendeurs en retard
  for (const obligation of overdueObligations) {
    try {
      await NotificationHelpers.sendOverdueCommissionAlert(
        obligation.vendor_id,
        {
          order_id: obligation.order_id,
          amount: obligation.amount_to_remit,
          due_date: obligation.due_date,
          days_overdue: Math.floor((now - new Date(obligation.due_date)) / (1000 * 60 * 60 * 24))
        }
      );
    } catch (notifError) {
      console.error('Erreur notification retard:', notifError);
    }
  }
  
  return {
    success: true,
    overdueCount: overdueObligations.length
  };
};

module.exports = {
  markCashCollected,
  remitPlatformCommission,
  getPendingObligations,
  checkOverdueObligations
};
