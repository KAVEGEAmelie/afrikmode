const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/auth');

// Import admin sub-routes
const adminStoresRoutes = require('./adminStores');
const adminProductsRoutes = require('./admin/adminProducts');
const adminVendorRequestsRoutes = require('./admin/adminVendorRequests');
const adminUsersRoutes = require('./admin/adminUsers');
const adminDashboardRoutes = require('./admin/adminDashboard');
const adminOrdersRoutes = require('./admin/adminOrders');
const adminVendorsRoutes = require('./admin/adminVendors');
const adminCategoriesRoutes = require('./admin/adminCategories');
const adminShippingRoutes = require('./admin/adminShipping');
const adminFinancesRoutes = require('./admin/adminFinances');
const adminReportsRoutes = require('./admin/adminReports');
const adminEditorialRoutes = require('./admin/adminEditorial');
const adminPaymentConfigRoutes = require('./admin/adminPaymentConfig');
const adminTransactionsRoutes = require('./admin/adminTransactions');
const adminContentModerationRoutes = require('./admin/adminContentModeration');
const adminAppearanceRoutes = require('./admin/adminAppearance');
const adminStatsRoutes = require('./admin/adminStats');
const adminCouponsRoutes = require('./admin/adminCoupons');
const adminTicketsRoutes = require('./admin/adminTickets');
const adminVendorApplicationsRoutes = require('./admin/adminVendorApplications');

// Middleware pour vérifier que l'utilisateur est admin
router.use(requireRole(['admin']));

// Mount admin sub-routes
router.use('/stores', adminStoresRoutes);
router.use('/products', adminProductsRoutes);
router.use('/vendor-requests', adminVendorRequestsRoutes);
router.use('/users', adminUsersRoutes);
router.use('/dashboard', adminDashboardRoutes);
router.use('/orders', adminOrdersRoutes);
router.use('/vendors', adminVendorsRoutes);
router.use('/categories', adminCategoriesRoutes);
router.use('/shipping', adminShippingRoutes);
router.use('/finances', adminFinancesRoutes);
router.use('/reports', adminReportsRoutes);
router.use('/editorial', adminEditorialRoutes);
router.use('/payment-config', adminPaymentConfigRoutes);
router.use('/transactions', adminTransactionsRoutes);
router.use('/content-moderation', adminContentModerationRoutes);
router.use('/appearance', adminAppearanceRoutes);

// Admin dashboard stats
router.get('/dashboard', async (req, res) => {
  const db = require('../config/database');
  
  try {
    // Stats globales
    const stats = await Promise.all([
      // Total utilisateurs
      db('users').whereNull('deleted_at').count('id as count').first(),
      // Total boutiques
      db('stores').whereNull('deleted_at').count('id as count').first(),
      // Total produits
      db('products').whereNull('deleted_at').count('id as count').first(),
      // Total commandes
      db('orders').count('id as count').first(),
      // Boutiques en attente
      db('stores').where('status', 'pending').whereNull('deleted_at').count('id as count').first(),
      // Commandes du jour
      db('orders').where(db.raw("DATE(created_at) = CURRENT_DATE")).count('id as count').first(),
      // Revenus total
      db('orders').where('status', 'delivered').sum('total_amount as total').first()
    ]);

    res.json({
      success: true,
      data: {
        totalUsers: parseInt(stats[0].count) || 0,
        totalStores: parseInt(stats[1].count) || 0,
        totalProducts: parseInt(stats[2].count) || 0,
        totalOrders: parseInt(stats[3].count) || 0,
        pendingStores: parseInt(stats[4].count) || 0,
        todayOrders: parseInt(stats[5].count) || 0,
        totalRevenue: parseFloat(stats[6].total) || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des stats',
      error: error.message
    });
  }
});

module.exports = router;
