const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const db = require('../config/database');

/**
 * @desc    Get admin statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getAdminStats = asyncHandler(async (req, res) => {
  // Stats générales
  const [
    totalUsers,
    totalOrders,
    totalProducts,
    totalRevenue,
    pendingOrders,
    activeVendors
  ] = await Promise.all([
    db('users').whereNull('deleted_at').count('* as count').first(),
    db('orders').count('* as count').first(),
    db('products').where('status', 'active').whereNull('deleted_at').count('* as count').first(),
    db('orders').where('payment_status', 'paid').sum('total_amount as total').first(),
    db('orders').where('status', 'pending').count('* as count').first(),
    db('users').where({ role: 'vendor', status: 'active' }).whereNull('deleted_at').count('* as count').first()
  ]);

  // Revenus par mois (6 derniers mois)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await db('orders')
    .select(db.raw("DATE_TRUNC('month', created_at) as month"))
    .sum('total_amount as revenue')
    .where('payment_status', 'paid')
    .where('created_at', '>=', sixMonthsAgo)
    .groupBy(db.raw("DATE_TRUNC('month', created_at)"))
    .orderBy('month', 'desc')
    .limit(6);

  // Commandes récentes
  const recentOrders = await db('orders')
    .select([
      'orders.id',
      'orders.order_number',
      'orders.total_amount',
      'orders.status',
      'orders.created_at',
      'users.first_name',
      'users.last_name',
      'users.email'
    ])
    .leftJoin('users', 'orders.customer_id', 'users.id')
    .orderBy('orders.created_at', 'desc')
    .limit(10);

  // Top produits
  const topProducts = await db('order_items')
    .select([
      'products.id',
      'products.name',
      'products.primary_image',
      'products.price'
    ])
    .sum('order_items.quantity as total_sold')
    .sum('order_items.total_price as total_revenue')
    .leftJoin('products', 'order_items.product_id', 'products.id')
    .groupBy('products.id', 'products.name', 'products.primary_image', 'products.price')
    .orderBy('total_sold', 'desc')
    .limit(5);

  res.json({
    success: true,
    data: {
      overview: {
        totalUsers: parseInt(totalUsers.count),
        totalOrders: parseInt(totalOrders.count),
        totalProducts: parseInt(totalProducts.count),
        totalRevenue: parseFloat(totalRevenue.total || 0),
        pendingOrders: parseInt(pendingOrders.count),
        activeVendors: parseInt(activeVendors.count)
      },
      monthlyRevenue: monthlyRevenue.map(m => ({
        month: m.month,
        revenue: parseFloat(m.revenue)
      })),
      recentOrders: recentOrders.map(order => ({
        id: order.id,
        orderNumber: order.order_number,
        totalAmount: parseFloat(order.total_amount),
        status: order.status,
        createdAt: order.created_at,
        customer: {
          name: `${order.first_name} ${order.last_name}`,
          email: order.email
        }
      })),
      topProducts: topProducts.map(p => ({
        id: p.id,
        name: p.name,
        image: p.primary_image,
        price: parseFloat(p.price),
        totalSold: parseInt(p.total_sold),
        totalRevenue: parseFloat(p.total_revenue)
      }))
    }
  });
});

module.exports = {
  getAdminStats
};
