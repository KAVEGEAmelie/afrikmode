/**
 * Service de gestion des paiements aux vendeurs
 * Gère le système d'escrow et les transferts automatiques
 */

const db = require('../config/database');
const NotificationHelpers = require('./notificationHelpers');

const getStoreVendorUserId = (store) => store?.vendor_id || store?.owner_id;

const getVendorEntityIdByUserId = async (query, vendorUserId) => {
  if (!vendorUserId) return null;
  const vendor = await query('vendors')
    .where({ user_id: vendorUserId })
    .first('id');
  return vendor?.id || null;
};

/**
 * Calculer les montants de commission pour une commande
 * @param {number} totalAmount - Montant total de la commande
 * @returns {object} - { vendorAmount, platformCommission, commissionRate }
 */
const calculateCommission = (totalAmount) => {
  const COMMISSION_RATE = 0.10; // 10% commission plateforme
  const platformCommission = totalAmount * COMMISSION_RATE;
  const vendorAmount = totalAmount - platformCommission;
  
  return {
    vendorAmount: parseFloat(vendorAmount.toFixed(2)),
    platformCommission: parseFloat(platformCommission.toFixed(2)),
    commissionRate: COMMISSION_RATE
  };
};

/**
 * Traiter le paiement au vendeur après confirmation de livraison
 * @param {string} orderId - ID de la commande
 * @param {string} userId - ID de l'utilisateur qui confirme
 * @param {object} trx - Transaction Knex (optionnel)
 */
const processVendorPayout = async (orderId, userId, trx = null) => {
  const query = trx || db;
  
  try {
    // Récupérer les informations de la commande
    const order = await query('orders')
      .where({ id: orderId })
      .first();
    
    if (!order) {
      throw new Error('Commande introuvable');
    }
    
    if (order.payout_processed) {
      throw new Error('Paiement vendeur déjà traité');
    }
    
    if (order.payment_status !== 'paid') {
      throw new Error('Commande non payée');
    }
    
    // Calculer les montants
    const { vendorAmount, platformCommission } = calculateCommission(order.total_amount);
    
    // Récupérer le vendeur de la boutique
    const store = await query('stores')
      .where({ id: order.store_id })
      .first();
    
    const storeVendorUserId = getStoreVendorUserId(store);
    const vendorEntityId = await getVendorEntityIdByUserId(query, storeVendorUserId);

    if (!store || !storeVendorUserId || !vendorEntityId) {
      throw new Error('Boutique ou vendeur introuvable');
    }
    
    // Récupérer ou créer le solde vendeur
    let vendorBalance = await query('vendor_balances')
      .where({ vendor_id: vendorEntityId })
      .first();
    
    if (!vendorBalance) {
      // Créer un nouveau solde vendeur
      [vendorBalance] = await query('vendor_balances')
        .insert({
          vendor_id: vendorEntityId,
          available_balance: 0,
          pending_balance: 0,
          total_earnings: 0,
          total_withdrawn: 0,
          total_commission_paid: 0,
          currency: 'XOF'
        })
        .returning('*');
    }
    
    // Mettre à jour le solde vendeur
    // Le montant reste en "pending" pendant 7 jours avant d'être disponible pour retrait
    await query('vendor_balances')
      .where({ vendor_id: vendorEntityId })
      .increment('pending_balance', vendorAmount)
      .increment('total_earnings', vendorAmount)
      .increment('total_commission_paid', platformCommission);
    
    // Créer une transaction dans l'historique
    const [transaction] = await query('vendor_balance_transactions')
      .insert({
        vendor_id: storeVendorUserId,
        transaction_type: 'order_payment',
        amount: vendorAmount,
        balance_after: parseFloat(vendorBalance.pending_balance) + vendorAmount,
        currency: 'XOF',
        reference_type: 'order',
        reference_id: orderId,
        description: `Paiement commande ${order.order_number} (90% après commission 10%)`,
        status: 'completed',
        metadata: JSON.stringify({
          order_number: order.order_number,
          total_amount: order.total_amount,
          vendor_amount: vendorAmount,
          platform_commission: platformCommission,
          commission_rate: 0.10,
          confirmed_by: userId
        })
      })
      .returning('*');
    
    // Mettre à jour la commande
    await query('orders')
      .where({ id: orderId })
      .update({
        payout_processed: true,
        payout_processed_at: query.fn.now(),
        vendor_payout_amount: vendorAmount,
        platform_commission: platformCommission,
        updated_at: query.fn.now()
      });
    
    // Envoyer notification au vendeur
    try {
      await NotificationHelpers.sendVendorPaymentNotification(
        storeVendorUserId,
        {
          order_number: order.order_number,
          order_id: order.id,
          amount: vendorAmount,
          commission: platformCommission,
          transaction_id: transaction.id
        },
        store.tenant_id || storeVendorUserId
      );
    } catch (notifError) {
      console.error('Erreur envoi notification vendeur:', notifError);
      // Ne pas faire échouer la transaction pour ça
    }
    
    return {
      success: true,
      vendorAmount,
      platformCommission,
      transactionId: transaction.id,
      message: 'Paiement vendeur traité avec succès'
    };
    
  } catch (error) {
    console.error('Erreur processVendorPayout:', error);
    throw error;
  }
};

/**
 * Transférer les fonds de "pending" vers "available" après le délai de sécurité
 * Cette fonction sera appelée par un cron job quotidien
 */
const processPendingPayouts = async () => {
  // Vérifier si la table vendor_balance_transactions existe
  try {
    const tableExists = await db.schema.hasTable('vendor_balance_transactions');
    if (!tableExists) {
      console.warn('⚠️ Table vendor_balance_transactions n\'existe pas, CRON job ignoré');
      return {
        success: true,
        processedCount: 0,
        message: 'Table vendor_balance_transactions non disponible'
      };
    }
  } catch (error) {
    console.warn('⚠️ Erreur vérification table vendor_balance_transactions:', error.message);
    return {
      success: true,
      processedCount: 0,
      message: 'Impossible de vérifier la table vendor_balance_transactions'
    };
  }

  const trx = await db.transaction();
  
  try {
    // Délai de sécurité de 7 jours
    const SECURITY_DELAY_DAYS = 7;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - SECURITY_DELAY_DAYS);
    
    // Trouver toutes les commandes confirmées il y a plus de 7 jours
    // dont les fonds ne sont pas encore disponibles
    const orders = await trx('orders')
      .where('payout_processed', true)
      .where('confirmed_at', '<', cutoffDate)
      .whereNotExists(function() {
        this.select('*')
          .from('vendor_balance_transactions')
          .whereRaw('vendor_balance_transactions.reference_id = orders.id')
          .where('vendor_balance_transactions.transaction_type', 'pending_to_available');
      });
    
    let processedCount = 0;
    
    for (const order of orders) {
      // Récupérer la boutique et le vendeur
      const store = await trx('stores')
        .where({ id: order.store_id })
        .first();
      
      const storeVendorUserId = getStoreVendorUserId(store);
      const vendorEntityId = await getVendorEntityIdByUserId(trx, storeVendorUserId);

      if (!store || !storeVendorUserId || !vendorEntityId) {
        console.warn(`Boutique introuvable pour commande ${order.order_number}`);
        continue;
      }
      
      // Transférer de pending vers available
      await trx('vendor_balances')
        .where({ vendor_id: vendorEntityId })
        .decrement('pending_balance', order.vendor_payout_amount)
        .increment('available_balance', order.vendor_payout_amount);
      
      // Récupérer le nouveau solde
      const balance = await trx('vendor_balances')
        .where({ vendor_id: vendorEntityId })
        .first();
      
      // Créer une transaction
      await trx('vendor_balance_transactions')
        .insert({
          vendor_id: storeVendorUserId,
          transaction_type: 'pending_to_available',
          amount: order.vendor_payout_amount,
          balance_after: balance.available_balance,
          currency: 'XOF',
          reference_type: 'order',
          reference_id: order.id,
          description: `Fonds disponibles pour retrait - Commande ${order.order_number}`,
          status: 'completed',
          metadata: JSON.stringify({
            order_number: order.order_number,
            security_delay_days: SECURITY_DELAY_DAYS,
            confirmed_at: order.confirmed_at
          })
        });
      
      processedCount++;
      
      // Notifier le vendeur que ses fonds sont maintenant disponibles
      try {
        await NotificationHelpers.sendVendorFundsAvailableNotification(
          storeVendorUserId,
          {
            amount: order.vendor_payout_amount,
            order_number: order.order_number,
            available_balance: balance.available_balance
          },
          store.tenant_id || storeVendorUserId
        );
      } catch (notifError) {
        console.error('Erreur notification fonds disponibles:', notifError);
      }
    }
    
    await trx.commit();
    
    console.log(`✅ ${processedCount} paiements transférés de pending vers available`);
    
    return {
      success: true,
      processedCount,
      message: `${processedCount} paiements traités`
    };
    
  } catch (error) {
    await trx.rollback();
    console.error('Erreur processPendingPayouts:', error);
    throw error;
  }
};

/**
 * Confirmation automatique des livraisons après X jours
 * Cette fonction sera appelée par un cron job quotidien
 */
const autoConfirmDeliveries = async () => {
  const trx = await db.transaction();
  
  try {
    // Auto-confirmer après 14 jours si le client n'a pas confirmé
    const AUTO_CONFIRM_DAYS = 14;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - AUTO_CONFIRM_DAYS);
    
    // Trouver toutes les commandes livrées il y a plus de 14 jours non confirmées
    const orders = await trx('orders')
      .where('status', 'delivered')
      .where('delivered_at', '<', cutoffDate)
      .whereNull('confirmed_at');
    
    let confirmedCount = 0;
    
    for (const order of orders) {
      // Confirmer la livraison automatiquement
      await trx('orders')
        .where({ id: order.id })
        .update({
          confirmed_at: trx.fn.now(),
          confirmed_by: order.customer_id,
          auto_confirmed: true,
          delivery_confirmation_notes: `Confirmation automatique après ${AUTO_CONFIRM_DAYS} jours`,
          updated_at: trx.fn.now()
        });
      
      // Traiter le paiement vendeur
      await processVendorPayout(order.id, order.customer_id, trx);
      
      confirmedCount++;
    }
    
    await trx.commit();
    
    console.log(`✅ ${confirmedCount} livraisons auto-confirmées`);
    
    return {
      success: true,
      confirmedCount,
      message: `${confirmedCount} livraisons auto-confirmées`
    };
    
  } catch (error) {
    await trx.rollback();
    console.error('Erreur autoConfirmDeliveries:', error);
    throw error;
  }
};

module.exports = {
  calculateCommission,
  processVendorPayout,
  processPendingPayouts,
  autoConfirmDeliveries
};
