const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { cache, CACHE_KEYS } = require('../../config/redis');

/**
 * @route GET /api/admin/dashboard
 * @desc Statistiques globales du dashboard admin
 * @access Private (Admin)
 */
router.get('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    // Vérifier le cache
    const cacheKey = `${CACHE_KEYS.ADMIN}:dashboard:stats`;
    const cached = await cache.get(cacheKey);
    
    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // Récupérer toutes les stats en parallèle
    const [usersStats, storesStats, productsStats, ordersStats, revenueStats, todayOrders] = await Promise.all([
      // Total utilisateurs
      db('users')
        .whereNull('deleted_at')
        .count('id as count')
        .first(),
      
      // Total boutiques et pending
      db('stores')
        .select([
          db.raw('COUNT(*) as total'),
          db.raw("COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending")
        ])
        .whereNull('deleted_at')
        .first(),
      
      // Total produits
      db('products')
        .whereNull('deleted_at')
        .count('id as count')
        .first(),
      
      // Total commandes
      db('orders')
        .whereNull('deleted_at')
        .count('id as count')
        .first(),
      
      // Revenue total (commandes payées, hors annulées)
      db('orders')
        .whereNull('deleted_at')
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .sum('total_amount as total')
        .first(),
      
      // Commandes du jour
      db('orders')
        .whereRaw("DATE(created_at) = CURRENT_DATE")
        .whereNull('deleted_at')
        .count('id as count')
        .first()
    ]);

    const data = {
      totalUsers: parseInt(usersStats?.count || 0),
      totalStores: parseInt(storesStats?.total || 0),
      pendingStores: parseInt(storesStats?.pending || 0),
      totalProducts: parseInt(productsStats?.count || 0),
      totalOrders: parseInt(ordersStats?.count || 0),
      totalRevenue: parseFloat(revenueStats?.total || 0),
      todayOrders: parseInt(todayOrders?.count || 0)
    };

    // Mettre en cache pour 5 minutes
    await cache.set(cacheKey, data, 300);

    res.json({
      success: true,
      data,
      cached: false
    });
  })
);

/**
 * @route GET /api/admin/dashboard/recent-activity
 * @desc Activités récentes (dernières commandes, nouveaux users, etc.)
 * @access Private (Admin)
 */
router.get('/recent-activity',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { limit = 10 } = req.query;

    // Récupérer les dernières activités
    const [recentOrders, recentUsers, recentStores, recentPayouts] = await Promise.all([
      // Dernières commandes (customer_name/email stockés directement sur la commande)
      db('orders')
        .select([
          'orders.id',
          'orders.order_number',
          'orders.total_amount',
          'orders.status',
          'orders.created_at',
          'orders.customer_name',
          'orders.customer_email'
        ])
        .whereNull('orders.deleted_at')
        .orderBy('orders.created_at', 'desc')
        .limit(parseInt(limit)),
      
      // Nouveaux utilisateurs
      db('users')
        .select([
          'id',
          db.raw("TRIM(CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, ''))) as name"),
          'email',
          'role',
          'created_at'
        ])
        .whereNull('deleted_at')
        .orderBy('created_at', 'desc')
        .limit(parseInt(limit)),
      
      // Nouvelles demandes boutiques
      db('stores')
        .leftJoin('users', 'stores.owner_id', 'users.id')
        .select([
          'stores.id',
          'stores.name as store_name',
          'stores.status',
          'stores.created_at',
          db.raw("TRIM(CONCAT(COALESCE(users.first_name, ''), ' ', COALESCE(users.last_name, ''))) as vendor_name"),
          'users.email as vendor_email'
        ])
        .whereNull('stores.deleted_at')
        .orderBy('stores.created_at', 'desc')
        .limit(parseInt(limit)),

      // Dernières demandes de retrait vendeur
      db('vendor_payouts')
        .leftJoin('vendors', 'vendor_payouts.vendor_id', 'vendors.id')
        .leftJoin('users', 'vendors.user_id', 'users.id')
        .select([
          'vendor_payouts.id',
          'vendor_payouts.amount',
          'vendor_payouts.net_amount',
          'vendor_payouts.status',
          'vendor_payouts.requested_at as created_at',
          db.raw("TRIM(CONCAT(COALESCE(users.first_name, ''), ' ', COALESCE(users.last_name, ''))) as vendor_name"),
          'users.email as vendor_email'
        ])
        .orderBy('vendor_payouts.requested_at', 'desc')
        .limit(parseInt(limit))
    ]);

    res.json({
      success: true,
      data: {
        recentOrders,
        recentUsers,
        recentStores,
        recentPayouts
      }
    });
  })
);

/**
 * @route GET /api/admin/dashboard/charts
 * @desc Données pour les graphiques du dashboard
 * @access Private (Admin)
 */
router.get('/charts',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { period = '7days' } = req.query;

    let dateFilter;
    switch (period) {
      case '24hours':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '24 hours'");
        break;
      case '7days':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '7 days'");
        break;
      case '30days':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '30 days'");
        break;
      case '90days':
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '90 days'");
        break;
      default:
        dateFilter = db.raw("created_at >= NOW() - INTERVAL '7 days'");
    }

    // Récupérer les données pour les graphiques
    const [salesByDay, ordersByStatus, usersByRole, storesByStatus, ordersByMonth, revenueByMonth, topProducts, salesByCategory] = await Promise.all([
      // Ventes par jour
      db('orders')
        .select([
          db.raw('DATE(created_at) as date'),
          db.raw('COUNT(*) as orders'),
          db.raw('SUM(total_amount) as revenue')
        ])
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .whereRaw(dateFilter)
        .groupByRaw('DATE(created_at)')
        .orderByRaw('DATE(created_at) ASC'),
      
      // Commandes par statut
      db('orders')
        .select([
          'status',
          db.raw('COUNT(*) as count')
        ])
        .whereNull('deleted_at')
        .groupBy('status'),
      
      // Utilisateurs par rôle
      db('users')
        .select([
          'role',
          db.raw('COUNT(*) as count')
        ])
        .whereNull('deleted_at')
        .groupBy('role'),
      
      // Boutiques par statut
      db('stores')
        .select([
          'status',
          db.raw('COUNT(*) as count')
        ])
        .whereNull('deleted_at')
        .groupBy('status'),
      
      // Commandes par mois (12 derniers mois)
      db('orders')
        .select([
          db.raw("TO_CHAR(created_at, 'YYYY-MM') as month"),
          db.raw('COUNT(*) as count')
        ])
        .whereRaw("created_at >= NOW() - INTERVAL '12 months'")
        .whereNull('deleted_at')
        .groupByRaw("TO_CHAR(created_at, 'YYYY-MM')")
        .orderByRaw("TO_CHAR(created_at, 'YYYY-MM') ASC"),
      
      // Revenus par mois (12 derniers mois)
      db('orders')
        .select([
          db.raw("TO_CHAR(created_at, 'YYYY-MM') as month"),
          db.raw('SUM(total_amount) as revenue')
        ])
        .where('payment_status', 'paid')
        .whereNot('status', 'cancelled')
        .whereNull('deleted_at')
        .whereRaw("created_at >= NOW() - INTERVAL '12 months'")
        .groupByRaw("TO_CHAR(created_at, 'YYYY-MM')")
        .orderByRaw("TO_CHAR(created_at, 'YYYY-MM') ASC"),
      
      // Top produits (par revenus)
      db('order_items')
        .leftJoin('products', 'order_items.product_id', 'products.id')
        .select([
          'products.id',
          'products.name',
          db.raw('SUM(order_items.quantity) as total_sold'),
          db.raw('SUM(order_items.total_price) as total_revenue')
        ])
        .whereNull('products.deleted_at')
        .groupBy('products.id', 'products.name')
        .orderByRaw('SUM(order_items.total_price) DESC')
        .limit(10),

      // Ventes par catégorie (revenus)
      db('order_items')
        .leftJoin('products', 'order_items.product_id', 'products.id')
        .leftJoin('categories', 'products.category_id', 'categories.id')
        .select([
          db.raw("COALESCE(categories.name, 'Autres') as category"),
          db.raw('SUM(order_items.total_price) as revenue')
        ])
        .groupByRaw("COALESCE(categories.name, 'Autres')")
        .orderByRaw('SUM(order_items.total_price) DESC')
        .limit(6)
    ]);

    res.json({
      success: true,
      data: {
        salesByDay,
        ordersByStatus,
        usersByRole,
        storesByStatus,
        ordersByMonth,
        revenueByMonth,
        topProducts,
        salesByCategory
      }
    });
  })
);

module.exports = router;
