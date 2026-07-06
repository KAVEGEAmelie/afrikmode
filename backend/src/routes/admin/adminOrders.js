const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { commonErrors } = require('../../middleware/errorHandler');
// CSV generation sans dépendance externe

/**
 * @route GET /api/admin/orders
 * @desc Récupérer toutes les commandes avec filtres
 * @access Private (Admin)
 */
router.get('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      status,
      payment_status,
      store_id,
      user_id,
      start_date,
      end_date,
      search,
      page = 1,
      limit = 50,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    let query = db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .leftJoin('stores', 'orders.store_id', 'stores.id')
      .select([
        'orders.id',
        'orders.order_number',
        'orders.customer_id',
        'orders.store_id',
        'orders.total_amount',
        'orders.status',
        'orders.payment_status',
        'orders.payment_method',
        'orders.created_at',
        'orders.updated_at',
        'users.first_name',
        'users.last_name',
        'users.email as customer_email',
        'stores.name as store_name'
      ])
      .whereNull('orders.deleted_at');

    // Filtres
    if (status) query = query.where('orders.status', status);
    if (payment_status) query = query.where('orders.payment_status', payment_status);
    if (store_id) query = query.where('orders.store_id', store_id);
    if (user_id) query = query.where('orders.customer_id', user_id);
    
    if (start_date) {
      query = query.where('orders.created_at', '>=', start_date);
    }
    if (end_date) {
      query = query.where('orders.created_at', '<=', end_date);
    }

    if (search) {
      query = query.where(function() {
        this.where('orders.order_number', 'ilike', `%${search}%`)
          .orWhere('users.email', 'ilike', `%${search}%`)
          .orWhere('stores.name', 'ilike', `%${search}%`);
      });
    }

    // Tri
    const validSortFields = ['created_at', 'total_amount', 'status', 'payment_status'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    query = query.orderBy(`orders.${sortField}`, order);

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    try {
      const countQuery = query.clone().clearSelect().clearOrder();
      const [total, orders] = await Promise.all([
        countQuery.count('orders.id as count').first(),
        query.limit(parseInt(limit)).offset(offset)
      ]);

      const totalCount = parseInt(total?.count || 0);

      res.json({
        success: true,
        data: orders || [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          totalPages: Math.ceil(totalCount / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching admin orders:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des commandes',
        error: error.message
      });
    }
  })
);

/**
 * @route GET /api/admin/orders/export
 * @desc Exporter les commandes en CSV
 * @access Private (Admin)
 */
router.get('/export',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      status,
      payment_status,
      start_date,
      end_date,
      format = 'csv'
    } = req.query;

    let query = db('orders')
      .leftJoin('users', 'orders.user_id', 'users.id')
      .leftJoin('stores', 'orders.store_id', 'stores.id')
      .select([
        'orders.order_number',
        'orders.created_at',
        'users.first_name',
        'users.last_name',
        'users.email as customer_email',
        'stores.name as store_name',
        'orders.total_amount',
        'orders.status',
        'orders.payment_status',
        'orders.payment_method'
      ])
      .whereNull('orders.deleted_at');

    // Appliquer les mêmes filtres
    if (status) query = query.where('orders.status', status);
    if (payment_status) query = query.where('orders.payment_status', payment_status);
    if (start_date) query = query.where('orders.created_at', '>=', start_date);
    if (end_date) query = query.where('orders.created_at', '<=', end_date);

    const orders = await query.orderBy('orders.created_at', 'desc');

    if (format === 'csv') {
      // Générer CSV
      const csvData = orders.map(order => ({
        'Numéro commande': order.order_number,
        'Date': new Date(order.created_at).toLocaleDateString('fr-FR'),
        'Client': `${order.first_name} ${order.last_name}`,
        'Email': order.customer_email,
        'Boutique': order.store_name,
        'Montant': order.total_amount,
        'Statut': order.status,
        'Paiement': order.payment_status,
        'Méthode': order.payment_method || 'N/A'
      }));

      // Convertir en CSV
      const headers = Object.keys(csvData[0] || {});
      const csvContent = [
        headers.join(','),
        ...csvData.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=commandes_${new Date().toISOString().split('T')[0]}.csv`);
      res.send('\ufeff' + csvContent); // BOM pour Excel UTF-8
    } else {
      // Format JSON
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=commandes_${new Date().toISOString().split('T')[0]}.json`);
      res.json({
        success: true,
        data: orders,
        exported_at: new Date().toISOString()
      });
    }
  })
);

module.exports = router;

