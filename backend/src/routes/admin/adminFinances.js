const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { commonErrors } = require('../../middleware/errorHandler');

/**
 * @route GET /api/admin/finances/overview
 * @desc Vue d'ensemble des finances
 * @access Private (Admin)
 */
router.get('/overview',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { period = '30d' } = req.query;

    let dateFilter;
    switch (period) {
      case '7d':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '7 days'");
        break;
      case '30d':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '30 days'");
        break;
      case '90d':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '90 days'");
        break;
      case '1y':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '1 year'");
        break;
      default:
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '30 days'");
    }

    const [revenue, commissions, payouts, orders] = await Promise.all([
      // Revenus totaux
      db('orders')
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .whereRaw(dateFilter)
        .sum('total_amount as total')
        .first(),

      // Commissions totales
      db('orders')
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .whereRaw(dateFilter)
        .select(db.raw('SUM(total_amount * 0.10) as total')) // 10% commission par défaut
        .first(),

      // Versements effectués
      db('vendor_payouts')
        .where('status', 'completed')
        .whereRaw(dateFilter)
        .sum('amount as total')
        .first(),

      // Nombre de commandes
      db('orders')
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .whereRaw(dateFilter)
        .count('id as count')
        .first()
    ]);

    res.json({
      success: true,
      data: {
        total_revenue: parseFloat(revenue?.total || 0),
        total_commissions: parseFloat(commissions?.total || 0),
        total_payouts: parseFloat(payouts?.total || 0),
        total_orders: parseInt(orders?.count || 0),
        net_revenue: parseFloat(revenue?.total || 0) - parseFloat(commissions?.total || 0)
      }
    });
  })
);

/**
 * @route GET /api/admin/finances/cycle
 * @desc Cycle de l'argent : pour chaque commande payée, suivi paiement → livraison → versement vendeur
 * @access Private (Admin)
 */
router.get('/cycle',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { limit = 50 } = req.query;

    const orders = await db('orders as o')
      .leftJoin('users as u', 'o.customer_id', 'u.id')
      .leftJoin('stores as s', 'o.store_id', 's.id')
      .where('o.payment_status', 'paid')
      .whereNot('o.status', 'cancelled')
      .select([
        'o.id',
        'o.order_number',
        'o.total_amount',
        'o.status',
        'o.payment_date',
        'o.created_at',
        'o.delivered_at',
        'o.actual_delivery_date',
        'o.confirmed_at',
        'o.payout_processed',
        'o.payout_processed_at',
        'o.vendor_payout_amount',
        'o.platform_commission',
        'u.first_name as customer_first_name',
        'u.last_name as customer_last_name',
        's.name as store_name'
      ])
      .orderBy('o.created_at', 'desc')
      .limit(Math.min(200, parseInt(limit)));

    const cycle = orders.map(o => {
      const total = parseFloat(o.total_amount) || 0;
      // Si le versement n'a pas encore eu lieu, montrer la projection 90/10
      const commission = o.payout_processed ? parseFloat(o.platform_commission) : Math.round(total * 0.10);
      const vendorShare = o.payout_processed ? parseFloat(o.vendor_payout_amount) : total - Math.round(total * 0.10);

      let etape = 'paye';
      if (o.payout_processed) etape = 'verse_vendeur';
      else if (o.confirmed_at) etape = 'reception_confirmee';
      else if (o.status === 'delivered') etape = 'livre';
      else if (o.status === 'shipped') etape = 'expedie';
      else if (o.status === 'processing') etape = 'preparation';

      return {
        order_id: o.id,
        order_number: o.order_number,
        customer_name: `${o.customer_first_name || ''} ${o.customer_last_name || ''}`.trim(),
        store_name: o.store_name,
        total_amount: total,
        platform_commission: commission,
        vendor_share: vendorShare,
        status: o.status,
        etape,
        paid_at: o.payment_date || o.created_at,
        delivered_at: o.delivered_at || o.actual_delivery_date,
        receipt_confirmed_at: o.confirmed_at,
        payout_processed: !!o.payout_processed,
        payout_processed_at: o.payout_processed_at
      };
    });

    res.json({ success: true, data: { cycle } });
  })
);

/**
 * @route GET /api/admin/finances/revenue-chart
 * @desc Graphique des revenus par période
 * @access Private (Admin)
 */
router.get('/revenue-chart',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { period = '30d', groupBy = 'day' } = req.query;

    let dateFilter, groupExpr;
    switch (period) {
      case '7d':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '7 days'");
        groupExpr = 'DATE(created_at)';
        break;
      case '30d':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '30 days'");
        groupExpr = 'DATE(created_at)';
        break;
      case '90d':
      case '1y':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '90 days'");
        groupExpr = "DATE_TRUNC('week', created_at)";
        break;
      default:
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '30 days'");
        groupExpr = 'DATE(created_at)';
    }

    const revenueData = await db('orders')
      .where('payment_status', 'paid')
      .whereNot('status', 'cancelled')
      .whereRaw(dateFilter)
      .select([
        db.raw(`${groupExpr} as period`),
        db.raw('SUM(total_amount) as revenue'),
        db.raw('COUNT(*) as orders')
      ])
      .groupByRaw(groupExpr)
      .orderBy('period', 'asc');

    res.json({
      success: true,
      data: revenueData
    });
  })
);

/**
 * @route GET /api/admin/finances/commissions
 * @desc Détails des commissions
 * @access Private (Admin)
 */
router.get('/commissions',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, start_date, end_date } = req.query;

    try {
      let query = db('orders')
        .leftJoin('stores', 'orders.store_id', 'stores.id')
        .where('orders.payment_status', 'paid')
        .whereNot('orders.status', 'cancelled')
        .whereNull('orders.deleted_at')
        .select([
          'orders.id',
          'orders.order_number',
          'orders.total_amount',
          'orders.created_at',
          'stores.name as store_name',
          db.raw('CAST(orders.total_amount * 0.10 AS DECIMAL(10,2)) as commission')
        ]);

      if (start_date) query = query.where('orders.created_at', '>=', start_date);
      if (end_date) query = query.where('orders.created_at', '<=', end_date);

      const offset = (parseInt(page) - 1) * parseInt(limit);
      const countQuery = query.clone().clearSelect().clearOrder();
      
      const [total, commissions] = await Promise.all([
        countQuery.count('orders.id as count').first(),
        query
          .orderBy('orders.created_at', 'desc')
          .limit(parseInt(limit))
          .offset(offset)
      ]);

      const totalCount = parseInt(total?.count || 0);

      res.json({
        success: true,
        data: commissions || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          totalPages: Math.ceil(totalCount / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching commissions:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des commissions',
        error: error.message
      });
    }
  })
);

/**
 * @route GET /api/admin/finances/payouts
 * @desc Liste des versements
 * @access Private (Admin)
 */
router.get('/payouts',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, status, start_date, end_date } = req.query;

    let query = db('vendor_payouts')
      .leftJoin('vendors', 'vendor_payouts.vendor_id', 'vendors.id')
      .leftJoin('users', 'vendors.user_id', 'users.id')
      .select([
        'vendor_payouts.id',
        'vendor_payouts.amount',
        'vendor_payouts.status',
        'vendor_payouts.payment_method',
        'vendor_payouts.created_at',
        'vendors.business_name',
        'users.email as vendor_email'
      ]);

    if (status) query = query.where('vendor_payouts.status', status);
    if (start_date) query = query.where('vendor_payouts.created_at', '>=', start_date);
    if (end_date) query = query.where('vendor_payouts.created_at', '<=', end_date);

    const offset = (page - 1) * limit;
    const total = await query.clone().count('vendor_payouts.id as count').first();
    const payouts = await query
      .orderBy('vendor_payouts.created_at', 'desc')
      .limit(parseInt(limit))
      .offset(offset);

    res.json({
      success: true,
      data: payouts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total.count),
        totalPages: Math.ceil(total.count / limit)
      }
    });
  })
);

/**
 * @route GET /api/admin/finances/pending-payouts
 * @desc Liste des versements en attente aux vendeurs
 * @access Private (Admin)
 */
router.get('/pending-payouts',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50 } = req.query;

    let query = db('vendor_payouts')
      .leftJoin('vendors', 'vendor_payouts.vendor_id', 'vendors.id')
      .leftJoin('users', 'vendors.user_id', 'users.id')
      .select([
        'vendor_payouts.id',
        'vendor_payouts.amount',
        'vendor_payouts.fee',
        'vendor_payouts.net_amount',
        'vendor_payouts.status',
        'vendor_payouts.payment_method',
        'vendor_payouts.payment_details',
        'vendor_payouts.request_notes',
        'vendor_payouts.requested_at',
        'vendor_payouts.created_at',
        'vendors.business_name',
        'vendors.id as vendor_id',
        'users.email as vendor_email',
        'users.first_name as vendor_first_name',
        'users.last_name as vendor_last_name'
      ])
      .where('vendor_payouts.status', 'pending');

    const offset = (page - 1) * limit;
    const total = await query.clone().clearSelect().count('vendor_payouts.id as count').first();
    const payouts = await query
      .orderBy('vendor_payouts.created_at', 'asc')
      .limit(parseInt(limit))
      .offset(offset);

    res.json({
      success: true,
      data: payouts.map(payout => ({
        id: payout.id,
        amount: parseFloat(payout.amount),
        fee: parseFloat(payout.fee || 0),
        netAmount: parseFloat(payout.net_amount || payout.amount),
        status: payout.status,
        paymentMethod: payout.payment_method,
        paymentDetails: typeof payout.payment_details === 'string'
          ? JSON.parse(payout.payment_details)
          : (payout.payment_details || {}),
        requestNotes: payout.request_notes,
        requestedAt: payout.requested_at || payout.created_at,
        createdAt: payout.created_at,
        vendor: {
          id: payout.vendor_id,
          businessName: payout.business_name,
          name: `${payout.vendor_first_name || ''} ${payout.vendor_last_name || ''}`.trim() || 'Vendeur',
          email: payout.vendor_email
        }
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total?.count || 0),
        totalPages: Math.ceil((total?.count || 0) / limit)
      }
    });
  })
);

/**
 * @route POST /api/admin/finances/invoices/generate
 * @desc Générer une facture
 * @access Private (Admin)
 */
router.post('/invoices/generate',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { order_id, vendor_id, type = 'order' } = req.body;

    if (!order_id && !vendor_id) {
      throw commonErrors.validation({
        order_id: !order_id && type === 'order' ? 'Order ID requis' : undefined,
        vendor_id: !vendor_id && type === 'vendor' ? 'Vendor ID requis' : undefined
      });
    }

    let invoiceData = {};

    if (type === 'order' && order_id) {
      // Facture pour une commande
      const order = await db('orders')
        .leftJoin('users', 'orders.user_id', 'users.id')
        .leftJoin('stores', 'orders.store_id', 'stores.id')
        .select([
          'orders.*',
          'users.first_name',
          'users.last_name',
          'users.email as customer_email',
          'stores.name as store_name',
          'stores.email as store_email'
        ])
        .where('orders.id', order_id)
        .first();

      if (!order) {
        throw commonErrors.notFound('Commande');
      }

      const orderItems = await db('order_items')
        .leftJoin('products', 'order_items.product_id', 'products.id')
        .select([
          'order_items.*',
          'products.name as product_name',
          'products.sku'
        ])
        .where('order_items.order_id', order_id);

      invoiceData = {
        type: 'order',
        invoice_number: `INV-${order.order_number}`,
        order_id: order.id,
        order_number: order.order_number,
        customer: {
          name: `${order.first_name} ${order.last_name}`,
          email: order.customer_email
        },
        store: {
          name: order.store_name,
          email: order.store_email
        },
        items: orderItems.map(item => ({
          name: item.product_name,
          sku: item.sku,
          quantity: item.quantity,
          price: parseFloat(item.price),
          subtotal: parseFloat(item.subtotal)
        })),
        subtotal: parseFloat(order.subtotal || order.total_amount),
        tax: parseFloat(order.tax_amount || 0),
        shipping: parseFloat(order.shipping_cost || 0),
        total: parseFloat(order.total_amount),
        created_at: order.created_at
      };
    } else if (type === 'vendor' && vendor_id) {
      // Facture pour un vendeur (paiement)
      const vendor = await db('vendors')
        .leftJoin('users', 'vendors.user_id', 'users.id')
        .select([
          'vendors.*',
          'users.first_name',
          'users.last_name',
          'users.email'
        ])
        .where('vendors.id', vendor_id)
        .first();

      if (!vendor) {
        throw commonErrors.notFound('Vendeur');
      }

      // Récupérer le solde et les versements
      const balance = await db('vendor_balances')
        .where('vendor_id', vendor_id)
        .first();

      const recentPayouts = await db('vendor_payouts')
        .where('vendor_id', vendor_id)
        .where('status', 'completed')
        .orderBy('created_at', 'desc')
        .limit(10);

      invoiceData = {
        type: 'vendor',
        invoice_number: `INV-VENDOR-${vendor_id.substring(0, 8).toUpperCase()}`,
        vendor_id: vendor.id,
        vendor: {
          business_name: vendor.business_name,
          name: `${vendor.first_name} ${vendor.last_name}`,
          email: vendor.email
        },
        balance: {
          available: parseFloat(balance?.available_balance || 0),
          pending: parseFloat(balance?.pending_balance || 0),
          total: parseFloat(balance?.total_balance || 0)
        },
        recent_payouts: recentPayouts.map(p => ({
          amount: parseFloat(p.amount),
          status: p.status,
          payment_method: p.payment_method,
          created_at: p.created_at
        })),
        generated_at: new Date().toISOString()
      };
    }

    // Générer le numéro de facture unique
    const invoiceNumber = invoiceData.invoice_number || `INV-${Date.now()}`;

    res.json({
      success: true,
      message: 'Facture générée avec succès',
      data: {
        invoice_number: invoiceNumber,
        ...invoiceData,
        generated_at: new Date().toISOString()
      }
    });
  })
);

/**
 * @route GET /api/admin/finances/invoices
 * @desc Liste des factures générées
 * @access Private (Admin)
 */
router.get('/invoices',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, type, start_date, end_date } = req.query;

    // Note: Dans une vraie implémentation, on aurait une table invoices
    // Pour l'instant, on retourne les commandes complétées comme factures
    let query = db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .leftJoin('stores', 'orders.store_id', 'stores.id')
      .select([
        'orders.id',
        'orders.order_number',
        db.raw("CONCAT('INV-', orders.order_number) as invoice_number"),
        'orders.total_amount',
        'orders.status',
        'orders.created_at',
        'stores.name as store_name',
        'users.email as customer_email'
      ])
      .where('orders.payment_status', 'paid')
      .whereNot('orders.status', 'cancelled')
      .whereNull('orders.deleted_at');

    if (type) {
      // Type serait 'order' ou 'vendor' mais pour l'instant on a que 'order'
      // À implémenter avec une vraie table invoices
    }

    if (start_date) query = query.where('orders.created_at', '>=', start_date);
    if (end_date) query = query.where('orders.created_at', '<=', end_date);

    const offset = (page - 1) * limit;
    const total = await query.clone().clearSelect().clearOrder().count('orders.id as count').first();
    const invoices = await query
      .orderBy('orders.created_at', 'desc')
      .limit(parseInt(limit))
      .offset(offset);

    res.json({
      success: true,
      data: invoices,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total.count),
        totalPages: Math.ceil(total.count / limit)
      }
    });
  })
);

/**
 * @route POST /api/admin/finances/payouts/:id/approve
 * @desc Approuver une demande de versement vendeur (débite le solde disponible)
 * @access Private (Admin)
 */
router.post('/payouts/:id/approve',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { admin_notes, transaction_reference, manual = false } = req.body || {};

    const payout = await db('vendor_payouts').where({ id }).first();
    if (!payout) {
      throw commonErrors.notFound('Demande de versement');
    }
    if (payout.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cette demande a déjà été traitée (statut : ${payout.status})`
      });
    }

    const vendor = await db('vendors').where({ id: payout.vendor_id }).first();

    // Tenter le versement réel via FedaPay (mobile money uniquement)
    const paymentDetails = typeof payout.payment_details === 'string'
      ? JSON.parse(payout.payment_details)
      : (payout.payment_details || {});

    // FedaPay refuse les transferts inférieurs à 1000 FCFA : versement manuel direct dans ce cas
    const FEDAPAY_MIN_PAYOUT = 1000;
    const netAmount = parseFloat(payout.net_amount) || 0;

    let fedapayResult = null;
    if (!manual && payout.payment_method === 'mobile_money' && paymentDetails.mobile_number && netAmount >= FEDAPAY_MIN_PAYOUT) {
      const { fedapayService } = require('../../services/paymentService');
      if (fedapayService.isConfigured()) {
        const vendorUser = vendor
          ? await db('users').where({ id: vendor.user_id }).first()
          : null;
        try {
          fedapayResult = await fedapayService.sendVendorPayout({
            amount: payout.net_amount,
            phoneNumber: paymentDetails.mobile_number,
            operator: paymentDetails.mobile_operator,
            firstname: vendorUser?.first_name,
            lastname: vendorUser?.last_name,
            email: vendorUser?.email,
            description: `Versement vendeur AfrikMode - retrait ${id.slice(0, 8)}`
          });
        } catch (fedapayError) {
          return res.status(502).json({
            success: false,
            fedapay_failed: true,
            message: `Le transfert FedaPay a échoué : ${fedapayError.message}. Vous pouvez réessayer ou approuver en versement manuel.`
          });
        }
      }
    }

    const trx = await db.transaction();
    try {
      const now = new Date();

      // 1. Marquer la demande comme complétée
      await trx('vendor_payouts')
        .where({ id })
        .update({
          status: 'completed',
          reviewed_by: req.user.id,
          reviewed_at: now,
          processed_at: now,
          completed_at: now,
          admin_notes: admin_notes || (fedapayResult ? `Versé automatiquement via FedaPay (${fedapayResult.mode})` : 'Versement manuel'),
          transaction_reference: transaction_reference || fedapayResult?.providerPayoutId || null,
          updated_at: now
        });

      // 2. Débiter le solde disponible du vendeur
      await trx('vendor_balances')
        .where({ vendor_id: payout.vendor_id })
        .decrement('available_balance', payout.amount);

      const balance = await trx('vendor_balances')
        .where({ vendor_id: payout.vendor_id })
        .first();

      // 3. Tracer la transaction
      const hasTransactionsTable = await trx.schema.hasTable('vendor_balance_transactions');
      if (hasTransactionsTable && vendor) {
        await trx('vendor_balance_transactions').insert({
          vendor_id: vendor.user_id,
          transaction_type: 'payout',
          amount: -parseFloat(payout.amount),
          balance_after: balance ? balance.available_balance : 0,
          currency: 'XOF',
          reference_type: 'payout',
          reference_id: payout.id,
          description: `Retrait approuvé - ${parseFloat(payout.net_amount)} FCFA versés (frais ${parseFloat(payout.fee)} FCFA)`,
          status: 'completed',
          metadata: JSON.stringify({
            payment_method: payout.payment_method,
            approved_by: req.user.id
          })
        });
      }

      await trx.commit();

      // 4. Notifier le vendeur (hors transaction)
      if (vendor) {
        try {
          const NotificationHelpers = require('../../services/notificationHelpers');
          await NotificationHelpers.sendSystemNotification(
            { id: vendor.user_id },
            'Retrait approuvé',
            fedapayResult
              ? `Votre retrait a été approuvé : ${parseFloat(payout.net_amount)} FCFA ont été envoyés sur votre compte mobile money via FedaPay.`
              : `Votre demande de retrait a été approuvée : ${parseFloat(payout.net_amount)} FCFA vous ont été versés.`,
            'high'
          );
        } catch (notifError) {
          console.error('Erreur notification approbation retrait:', notifError);
        }
      }

      res.json({
        success: true,
        message: fedapayResult
          ? `Versement envoyé via FedaPay (réf. ${fedapayResult.providerPayoutId})`
          : 'Versement approuvé et solde vendeur mis à jour',
        data: {
          payout_id: id,
          status: 'completed',
          fedapay: fedapayResult
        }
      });
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  })
);

/**
 * @route POST /api/admin/finances/payouts/:id/reject
 * @desc Rejeter une demande de versement vendeur (le solde reste intact)
 * @access Private (Admin)
 */
router.post('/payouts/:id/reject',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body || {};

    if (!reason || !reason.trim()) {
      throw commonErrors.validation({ reason: 'La raison du rejet est requise' });
    }

    const payout = await db('vendor_payouts').where({ id }).first();
    if (!payout) {
      throw commonErrors.notFound('Demande de versement');
    }
    if (payout.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cette demande a déjà été traitée (statut : ${payout.status})`
      });
    }

    const now = new Date();
    await db('vendor_payouts')
      .where({ id })
      .update({
        status: 'rejected',
        reviewed_by: req.user.id,
        reviewed_at: now,
        rejection_reason: reason.trim(),
        updated_at: now
      });

    // Notifier le vendeur
    const vendor = await db('vendors').where({ id: payout.vendor_id }).first();
    if (vendor) {
      try {
        const NotificationHelpers = require('../../services/notificationHelpers');
        await NotificationHelpers.sendSystemNotification(
          { id: vendor.user_id },
          'Retrait rejeté',
          `Votre demande de retrait de ${parseFloat(payout.amount)} FCFA a été rejetée : ${reason.trim()}`,
          'high'
        );
      } catch (notifError) {
        console.error('Erreur notification rejet retrait:', notifError);
      }
    }

    res.json({
      success: true,
      message: 'Demande de versement rejetée',
      data: { payout_id: id, status: 'rejected' }
    });
  })
);

/**
 * @route GET /api/admin/finances/commissions-summary
 * @desc Statistiques des commissions + compteurs de versements
 * @access Private (Admin)
 */
router.get('/commissions-summary',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const [totalCommissions, monthlyCommissions, payoutCounts] = await Promise.all([
      // Commissions réellement prélevées (commandes dont le versement 90/10 est fait)
      db('orders')
        .where('payout_processed', true)
        .sum('platform_commission as total')
        .first(),

      db('orders')
        .where('payout_processed', true)
        .whereRaw("payout_processed_at >= DATE_TRUNC('month', NOW())")
        .sum('platform_commission as total')
        .first(),

      db('vendor_payouts')
        .select('status')
        .count('id as count')
        .groupBy('status')
    ]);

    const counts = {};
    payoutCounts.forEach(r => { counts[r.status] = parseInt(r.count); });

    res.json({
      success: true,
      data: {
        total_commissions: parseFloat(totalCommissions?.total || 0),
        monthly_commissions: parseFloat(monthlyCommissions?.total || 0),
        growth_percentage: 0,
        pending_payouts_count: counts['pending'] || 0,
        approved_payouts_count: (counts['approved'] || 0) + (counts['processing'] || 0),
        completed_payouts_count: counts['completed'] || 0,
        rejected_payouts_count: counts['rejected'] || 0
      }
    });
  })
);

module.exports = router;

