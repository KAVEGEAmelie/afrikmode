const express = require('express');
const router = express.Router();

console.log('🔍 [ADMIN INDEX] Chargement du module admin/index.js...');

// Import all admin route modules
const usersRoutes = require('./adminUsers');
const vendorRequestsRoutes = require('./adminVendorRequests');
const vendorsRoutes = require('./adminVendors');
const storesRoutes = require('./adminStores');
const productsRoutes = require('./adminProducts');
const categoriesRoutes = require('./adminCategories');
const contentModerationRoutes = require('./adminContentModeration');
const transactionsRoutes = require('./adminTransactions');
const paymentConfigRoutes = require('./adminPaymentConfig');
const reportsRoutes = require('./adminReports');
const editorialRoutes = require('./adminEditorial');
const ordersRoutes = require('./adminOrders');
const shippingRoutes = require('./adminShipping');
const dashboardRoutes = require('./adminDashboard');
const financesRoutes = require('./adminFinances');
const appearanceRoutes = require('./adminAppearance');
const statsRoutes = require('./adminStats');
const couponsRoutes = require('./adminCoupons');
const ticketsRoutes = require('./adminTickets');
const vendorApplicationsRoutes = require('./adminVendorApplications');
const codPaymentsRoutes = require('./adminCODPayments');
const knowledgeBaseRoutes = require('./adminKnowledgeBase');

console.log('✅ [ADMIN INDEX] Tous les modules importés');
console.log(`📊 [ADMIN INDEX] Routes à monter: stats=${!!statsRoutes}, coupons=${!!couponsRoutes}, tickets=${!!ticketsRoutes}, vendorApps=${!!vendorApplicationsRoutes}`);

/**
 * @swagger
 * tags:
 *   - name: Admin - Users
 *     description: User management (CRUD, status, roles)
 *   - name: Admin - Vendor Requests
 *     description: Vendor application approval management
 *   - name: Admin - Vendors
 *     description: Vendor moderation (warnings, suspensions, bans)
 *   - name: Admin - Categories
 *     description: Category management
 *   - name: Admin - Content Moderation
 *     description: Flagged content management
 *   - name: Admin - Transactions
 *     description: Transaction and dispute management
 *   - name: Admin - Payment Config
 *     description: Payment methods and commission configuration
 *   - name: Admin - Reports
 *     description: Report generation and scheduling
 *   - name: Admin - Editorial
 *     description: Blog, featured items, banners, newsletters
 */

// Mount all admin routes
router.use('/users', usersRoutes);
router.use('/vendor-requests', vendorRequestsRoutes);
router.use('/vendors', vendorsRoutes);
router.use('/stores', storesRoutes);
router.use('/products', productsRoutes);
router.use('/categories', categoriesRoutes);
router.use('/content-moderation', contentModerationRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/payment-config', paymentConfigRoutes);
router.use('/reports', reportsRoutes);
router.use('/editorial', editorialRoutes);
router.use('/orders', ordersRoutes);
router.use('/shipping', shippingRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/finances', financesRoutes);
router.use('/appearance', appearanceRoutes);
router.use('/stats', statsRoutes);
router.use('/coupons', couponsRoutes);
router.use('/tickets', ticketsRoutes);
router.use('/vendor-applications', vendorApplicationsRoutes);
router.use('/cod-payments', codPaymentsRoutes);
router.use('/knowledge-base', knowledgeBaseRoutes);

console.log('✅ [ADMIN INDEX] Toutes les routes montées (incluant COD payments)');

module.exports = router;

