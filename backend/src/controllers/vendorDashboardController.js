/**
 * VENDOR DASHBOARD CONTROLLER
 * Handles all dashboard-related operations for vendors
 */

const db = require('../config/database');

/**
 * Get dashboard overview
 */
const getDashboardOverview = async (req, res) => {
  try {
    const vendorId = req.user.id;
    
    // Get basic dashboard data
    const dashboardData = {
      stats: {
        totalSales: 0,
        totalOrders: 0,
        totalProducts: 0,
        pendingOrders: 0,
        activeCustomers: 0,
        averageRating: 0,
        revenueGrowth: 0,
        ordersGrowth: 0,
        productsGrowth: 0
      },
      recentActivities: [],
      topProducts: [],
      salesChart: [],
      ordersChart: [],
      revenueChart: null
    };

    // First, get the vendor's store(s)
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');

    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: dashboardData
      });
    }

    // Calculate date ranges for growth comparison
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get product count (current and last month for growth)
    const [productCount, lastMonthProductCount] = await Promise.all([
      db('products')
        .whereIn('store_id', storeIds)
        .whereNull('deleted_at')
        .count('id as count')
        .first(),
      db('products')
        .whereIn('store_id', storeIds)
        .where('created_at', '<', currentMonthStart)
        .whereNull('deleted_at')
        .count('id as count')
        .first()
    ]);
    dashboardData.stats.totalProducts = parseInt(productCount.count) || 0;
    const lastMonthProducts = parseInt(lastMonthProductCount.count) || 0;
    dashboardData.stats.productsGrowth = lastMonthProducts > 0 
      ? Math.round(((dashboardData.stats.totalProducts - lastMonthProducts) / lastMonthProducts) * 100 * 10) / 10
      : 0;

    // Get order count (current and last month for growth)
    const [orderCount, lastMonthOrderCount] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', lastMonthStart)
        .where('o.created_at', '<', currentMonthStart)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first()
    ]);
    dashboardData.stats.totalOrders = parseInt(orderCount.count) || 0;
    const lastMonthOrders = parseInt(lastMonthOrderCount.count) || 0;
    dashboardData.stats.ordersGrowth = lastMonthOrders > 0
      ? Math.round(((dashboardData.stats.totalOrders - lastMonthOrders) / lastMonthOrders) * 100 * 10) / 10
      : 0;

    // Get revenue (current and last month for growth)
    const [revenue, lastMonthRevenue] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', lastMonthStart)
        .where('o.created_at', '<', currentMonthStart)
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first()
    ]);
    dashboardData.stats.totalSales = parseFloat(revenue.total) || 0;
    const lastMonthSales = parseFloat(lastMonthRevenue.total) || 0;
    dashboardData.stats.revenueGrowth = lastMonthSales > 0
      ? Math.round(((dashboardData.stats.totalSales - lastMonthSales) / lastMonthSales) * 100 * 10) / 10
      : 0;

    // Get pending orders
    const pendingOrders = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .whereIn('o.status', ['pending', 'confirmed', 'processing'])
      .whereNull('o.deleted_at')
      .countDistinct('o.id as count')
      .first();
    dashboardData.stats.pendingOrders = parseInt(pendingOrders.count) || 0;

    // Get active customers (unique customers who ordered this month)
    const activeCustomers = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', currentMonthStart)
      .whereNull('o.deleted_at')
      .countDistinct('o.customer_id as count')
      .first();
    dashboardData.stats.activeCustomers = parseInt(activeCustomers.count) || 0;

    // Get average rating
    const avgRating = await db('product_reviews as r')
      .innerJoin('products as p', 'r.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .whereNull('r.deleted_at')
      .avg('r.rating as avg')
      .first();
    dashboardData.stats.averageRating = parseFloat(avgRating.avg) || 0;

    // Get top products (by revenue)
    const topProducts = await db('order_items as oi')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .innerJoin('orders as o', 'oi.order_id', 'o.id')
      .whereIn('p.store_id', storeIds)
      .where('o.status', 'delivered')
      .whereNull('p.deleted_at')
      .select([
        'p.id',
        'p.name',
        'p.primary_image',
        'p.price',
        db.raw('SUM(oi.quantity) as total_sold'),
        db.raw('SUM(oi.total_price) as total_revenue')
      ])
      .groupBy('p.id', 'p.name', 'p.primary_image', 'p.price')
      .orderByRaw('SUM(oi.total_price) DESC')
      .limit(5);

    dashboardData.topProducts = topProducts.map(p => ({
      id: p.id,
      name: p.name,
      image: p.primary_image || null,
      price: parseFloat(p.price) || 0,
      sales: parseInt(p.total_sold) || 0,
      revenue: parseFloat(p.total_revenue) || 0
    }));

    // Get sales chart (last 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const salesChart = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.status', 'delivered')
      .where('o.created_at', '>=', thirtyDaysAgo)
      .whereNull('o.deleted_at')
      .select([
        db.raw('DATE(o.created_at) as date'),
        db.raw('SUM(oi.total_price) as revenue'),
        db.raw('COUNT(DISTINCT o.id) as orders')
      ])
      .groupByRaw('DATE(o.created_at)')
      .orderByRaw('DATE(o.created_at) ASC');

    dashboardData.salesChart = salesChart.map(item => ({
      date: item.date.toISOString().split('T')[0],
      revenue: parseFloat(item.revenue) || 0,
      orders: parseInt(item.orders) || 0
    }));

    // Get recent activities (last 10 orders, products, reviews)
    const [recentOrders, recentProducts, recentReviews] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('users as u', 'o.customer_id', 'u.id')
        .whereIn('p.store_id', storeIds)
        .whereNull('o.deleted_at')
        .select([
          'o.id',
          'o.order_number',
          'o.total_amount',
          'o.status',
          'o.created_at',
          db.raw("COALESCE(u.first_name, '') || ' ' || COALESCE(u.last_name, '') as customer_name")
        ])
        .groupBy('o.id', 'o.order_number', 'o.total_amount', 'o.status', 'o.created_at', 'u.first_name', 'u.last_name')
        .orderBy('o.created_at', 'desc')
        .limit(10),
      db('products')
        .whereIn('store_id', storeIds)
        .whereNull('deleted_at')
        .select('id', 'name', 'created_at')
        .orderBy('created_at', 'desc')
        .limit(5),
      db('product_reviews as r')
        .innerJoin('products as p', 'r.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .whereNull('r.deleted_at')
        .select('r.id', 'r.rating', 'r.comment', 'r.created_at', 'p.name as product_name')
        .orderBy('r.created_at', 'desc')
        .limit(5)
    ]);

    dashboardData.recentActivities = [
      ...recentOrders.map(o => {
        const customerName = (o.customer_name || '').trim() || 'Client';
        return {
          id: o.id,
          type: 'order',
          orderNumber: o.order_number,
          customerName,
          description: `Nouvelle commande #${o.order_number} de ${customerName}`,
          amount: parseFloat(o.total_amount) || 0,
          status: o.status,
          date: o.created_at.toISOString()
        };
      }),
      ...recentProducts.map(p => ({
        id: p.id,
        type: 'product',
        description: `Nouveau produit: ${p.name}`,
        date: p.created_at.toISOString()
      })),
      ...recentReviews.map(r => ({
        id: r.id,
        type: 'review',
        description: `Nouvelle note ${r.rating}/5 pour ${r.product_name}`,
        date: r.created_at.toISOString()
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error getting dashboard overview:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du tableau de bord',
      error: error.message
    });
  }
};

/**
 * Get dashboard statistics
 */
const getDashboardStats = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { period = '30d' } = req.query;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          sales: { total: 0, growth: 0, chart: [] },
          orders: { total: 0, growth: 0, chart: [] },
          customers: { total: 0, growth: 0, chart: [] },
          revenue: { total: 0, growth: 0, chart: [] }
        }
      });
    }

    // Calculate date range
    const now = new Date();
    let startDate, previousStartDate;
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        previousStartDate = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        previousStartDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        previousStartDate = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    }

    // Get current period stats
    const [currentSales, currentOrders, currentCustomers, currentRevenue] = await Promise.all([
      db('order_items as oi')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('orders as o', 'oi.order_id', 'o.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', startDate)
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', startDate)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', startDate)
        .whereNull('o.deleted_at')
        .countDistinct('o.customer_id as count')
        .first(),
      db('order_items as oi')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('orders as o', 'oi.order_id', 'o.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', startDate)
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first()
    ]);

    // Get previous period stats for growth calculation
    const [previousSales, previousOrders, previousCustomers, previousRevenue] = await Promise.all([
      db('order_items as oi')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('orders as o', 'oi.order_id', 'o.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', previousStartDate)
        .where('o.created_at', '<', startDate)
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', previousStartDate)
        .where('o.created_at', '<', startDate)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', previousStartDate)
        .where('o.created_at', '<', startDate)
        .whereNull('o.deleted_at')
        .countDistinct('o.customer_id as count')
        .first(),
      db('order_items as oi')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('orders as o', 'oi.order_id', 'o.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', previousStartDate)
        .where('o.created_at', '<', startDate)
        .whereNull('o.deleted_at')
        .sum('oi.total_price as total')
        .first()
    ]);

    // Calculate growth
    const calculateGrowth = (current, previous) => {
      if (!previous || previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100 * 10) / 10;
    };

    const salesTotal = parseFloat(currentSales.total) || 0;
    const previousSalesTotal = parseFloat(previousSales.total) || 0;
    const ordersTotal = parseInt(currentOrders.count) || 0;
    const previousOrdersTotal = parseInt(previousOrders.count) || 0;
    const customersTotal = parseInt(currentCustomers.count) || 0;
    const previousCustomersTotal = parseInt(previousCustomers.count) || 0;
    const revenueTotal = parseFloat(currentRevenue.total) || 0;
    const previousRevenueTotal = parseFloat(previousRevenue.total) || 0;

    // Get chart data (daily breakdown)
    const chartData = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', startDate)
      .whereNull('o.deleted_at')
      .select([
        db.raw('DATE(o.created_at) as date'),
        db.raw('SUM(oi.total_price) as revenue'),
        db.raw('COUNT(DISTINCT o.id) as orders'),
        db.raw('COUNT(DISTINCT o.customer_id) as customers')
      ])
      .groupByRaw('DATE(o.created_at)')
      .orderByRaw('DATE(o.created_at) ASC');

    const stats = {
      sales: {
        total: salesTotal,
        growth: calculateGrowth(salesTotal, previousSalesTotal),
        chart: chartData.map(d => ({
          date: d.date.toISOString().split('T')[0],
          value: parseFloat(d.revenue) || 0
        }))
      },
      orders: {
        total: ordersTotal,
        growth: calculateGrowth(ordersTotal, previousOrdersTotal),
        chart: chartData.map(d => ({
          date: d.date.toISOString().split('T')[0],
          value: parseInt(d.orders) || 0
        }))
      },
      customers: {
        total: customersTotal,
        growth: calculateGrowth(customersTotal, previousCustomersTotal),
        chart: chartData.map(d => ({
          date: d.date.toISOString().split('T')[0],
          value: parseInt(d.customers) || 0
        }))
      },
      revenue: {
        total: revenueTotal,
        growth: calculateGrowth(revenueTotal, previousRevenueTotal),
        chart: chartData.map(d => ({
          date: d.date.toISOString().split('T')[0],
          value: parseFloat(d.revenue) || 0
        }))
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * Get KPIs
 */
const getKPIs = async (req, res) => {
  try {
    const vendorId = req.user.id;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          conversionRate: 0,
          averageOrderValue: 0,
          customerRetention: 0,
          inventoryTurnover: 0
        }
      });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get conversion rate (orders / product views)
    const [totalOrders, totalViews] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('product_views')
        .innerJoin('products as p', 'product_views.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('product_views.viewed_at', '>=', thirtyDaysAgo)
        .count('product_views.id as count')
        .first()
    ]);

    const ordersCount = parseInt(totalOrders.count) || 0;
    const viewsCount = parseInt(totalViews.count) || 0;
    const conversionRate = viewsCount > 0 ? Math.round((ordersCount / viewsCount) * 100 * 100) / 100 : 0;

    // Get average order value
    const avgOrderValue = await db('order_items as oi')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .innerJoin('orders as o', 'oi.order_id', 'o.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', thirtyDaysAgo)
      .whereNull('o.deleted_at')
      .avg('o.total_amount as avg')
      .first();
    const averageOrderValue = parseFloat(avgOrderValue.avg) || 0;

    // Get customer retention (customers who ordered in both periods)
    const [recentCustomers, previousCustomers] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .select('o.customer_id')
        .distinct(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', sixtyDaysAgo)
        .where('o.created_at', '<', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .select('o.customer_id')
        .distinct()
    ]);

    const recentCustomerIds = recentCustomers.map(c => c.customer_id);
    const previousCustomerIds = previousCustomers.map(c => c.customer_id);
    const returningCustomers = recentCustomerIds.filter(id => previousCustomerIds.includes(id)).length;
    const customerRetention = previousCustomerIds.length > 0 
      ? Math.round((returningCustomers / previousCustomerIds.length) * 100 * 10) / 10 
      : 0;

    // Get inventory turnover (cost of goods sold / average inventory)
    const [cogs, avgInventory] = await Promise.all([
      db('order_items as oi')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .innerJoin('orders as o', 'oi.order_id', 'o.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .sum(db.raw('oi.quantity * p.cost_price'))
        .first(),
      db('products')
        .whereIn('store_id', storeIds)
        .whereNull('deleted_at')
        .avg(db.raw('stock_quantity * cost_price'))
        .first()
    ]);

    const costOfGoodsSold = parseFloat(cogs.sum) || 0;
    const averageInventory = parseFloat(avgInventory.avg) || 0;
    const inventoryTurnover = averageInventory > 0 
      ? Math.round((costOfGoodsSold / averageInventory) * 100) / 100 
      : 0;

    const kpis = {
      conversionRate,
      averageOrderValue,
      customerRetention,
      inventoryTurnover
    };

    res.json({
      success: true,
      data: kpis
    });
  } catch (error) {
    console.error('Error getting KPIs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des KPI',
      error: error.message
    });
  }
};

/**
 * Get recent activity
 */
const getRecentActivity = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { limit = 10 } = req.query;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: []
      });
    }

    const limitNum = parseInt(limit) || 10;

    // Get recent orders
    const recentOrders = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .innerJoin('users as u', 'o.customer_id', 'u.id')
      .whereIn('p.store_id', storeIds)
      .whereNull('o.deleted_at')
      .select([
        'o.id',
        'o.order_number',
        'o.total_amount',
        'o.status',
        'o.created_at',
        db.raw("CONCAT(u.first_name, ' ', u.last_name) as customer_name")
      ])
      .orderBy('o.created_at', 'desc')
      .limit(limitNum)
      .groupBy('o.id', 'o.order_number', 'o.total_amount', 'o.status', 'o.created_at', 'u.first_name', 'u.last_name');

    // Get recent products
    const recentProducts = await db('products')
      .whereIn('store_id', storeIds)
      .whereNull('deleted_at')
      .select('id', 'name', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(limitNum);

    // Get recent reviews
    const recentReviews = await db('product_reviews as r')
      .innerJoin('products as p', 'r.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .whereNull('r.deleted_at')
      .select('r.id', 'r.rating', 'r.comment', 'r.created_at', 'p.name as product_name')
      .orderBy('r.created_at', 'desc')
      .limit(limitNum);

    const activities = [
      ...recentOrders.map(o => ({
        id: o.id,
        type: 'order',
        title: `Nouvelle commande #${o.order_number}`,
        description: `Commande de ${o.customer_name} - ${parseFloat(o.total_amount).toLocaleString('fr-FR')} FCFA`,
        amount: parseFloat(o.total_amount) || 0,
        status: o.status,
        date: o.created_at.toISOString(),
        icon: 'shopping_cart',
        color: '#2196f3'
      })),
      ...recentProducts.map(p => ({
        id: p.id,
        type: 'product',
        title: 'Nouveau produit',
        description: p.name,
        date: p.created_at.toISOString(),
        icon: 'inventory',
        color: '#4caf50'
      })),
      ...recentReviews.map(r => ({
        id: r.id,
        type: 'review',
        title: `Nouvelle note ${r.rating}/5`,
        description: `${r.product_name} - ${r.comment ? r.comment.substring(0, 50) + '...' : 'Sans commentaire'}`,
        date: r.created_at.toISOString(),
        icon: 'star',
        color: '#ffc107'
      }))
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limitNum);

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Error getting recent activity:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'activité récente',
      error: error.message
    });
  }
};

/**
 * Get activity by type
 */
const getActivityByType = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { type } = req.params;
    const { limit = 10 } = req.query;

    const activities = [];

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Error getting activity by type:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'activité',
      error: error.message
    });
  }
};

/**
 * Get performance metrics
 */
const getPerformanceMetrics = async (req, res) => {
  try {
    const vendorId = req.user.id;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          conversionRate: 0,
          averageCart: 0,
          deliveryRate: 0,
          averageRating: 0,
          returnRate: 0,
          responseTime: 0
        }
      });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get conversion rate
    const [ordersCount, viewsCount] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('product_views')
        .innerJoin('products as p', 'product_views.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('product_views.viewed_at', '>=', thirtyDaysAgo)
        .count('product_views.id as count')
        .first()
    ]);
    const conversionRate = (parseInt(viewsCount.count) || 0) > 0
      ? Math.round(((parseInt(ordersCount.count) || 0) / (parseInt(viewsCount.count) || 1)) * 100 * 10) / 10
      : 0;

    // Get average cart value
    const avgCart = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', thirtyDaysAgo)
      .whereNull('o.deleted_at')
      .avg('o.total_amount as avg')
      .first();
    const averageCart = parseFloat(avgCart.avg) || 0;

    // Get delivery rate (delivered / total orders)
    const [deliveredOrders, totalOrders] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'delivered')
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first(),
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first()
    ]);
    const deliveryRate = (parseInt(totalOrders.count) || 0) > 0
      ? Math.round(((parseInt(deliveredOrders.count) || 0) / (parseInt(totalOrders.count) || 1)) * 100 * 10) / 10
      : 0;

    // Get average rating
    const avgRating = await db('product_reviews as r')
      .innerJoin('products as p', 'r.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .whereNull('r.deleted_at')
      .avg('r.rating as avg')
      .first();
    const averageRating = parseFloat(avgRating.avg) || 0;

    // Get return rate (refunded orders / total orders)
    const [refundedOrders] = await Promise.all([
      db('orders as o')
        .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
        .innerJoin('products as p', 'oi.product_id', 'p.id')
        .whereIn('p.store_id', storeIds)
        .where('o.status', 'refunded')
        .where('o.created_at', '>=', thirtyDaysAgo)
        .whereNull('o.deleted_at')
        .countDistinct('o.id as count')
        .first()
    ]);
    const returnRate = (parseInt(totalOrders.count) || 0) > 0
      ? Math.round(((parseInt(refundedOrders.count) || 0) / (parseInt(totalOrders.count) || 1)) * 100 * 10) / 10
      : 0;

    // Get average response time (from messages - simplified)
    // This would ideally come from a messages table
    const responseTime = 0; // TODO: Calculate from messages table if available

    const metrics = {
      conversionRate,
      averageCart,
      deliveryRate,
      averageRating,
      returnRate,
      responseTime
    };

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    console.error('Error getting performance metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des métriques de performance',
      error: error.message
    });
  }
};

/**
 * Get charts data (revenue by category, orders by status, top customers)
 */
const getCharts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { period = '30d' } = req.query;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          revenueByCategory: [],
          ordersByStatus: [],
          topCustomers: []
        }
      });
    }

    // Calculate date range
    const now = new Date();
    let startDate;
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get revenue by category
    const revenueByCategory = await db('order_items as oi')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .innerJoin('categories as c', 'p.category_id', 'c.id')
      .innerJoin('orders as o', 'oi.order_id', 'o.id')
      .whereIn('p.store_id', storeIds)
      .where('o.status', 'delivered')
      .where('o.created_at', '>=', startDate)
      .whereNull('o.deleted_at')
      .select([
        'c.id',
        'c.name',
        db.raw('SUM(oi.total_price) as revenue'),
        db.raw('SUM(oi.quantity) as quantity')
      ])
      .groupBy('c.id', 'c.name')
      .orderByRaw('SUM(oi.total_price) DESC')
      .limit(10);

    // Get orders by status
    const ordersByStatus = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', startDate)
      .whereNull('o.deleted_at')
      .select([
        'o.status',
        db.raw('COUNT(DISTINCT o.id) as count')
      ])
      .groupBy('o.status');

    // Get top customers
    const topCustomers = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .innerJoin('users as u', 'o.customer_id', 'u.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', startDate)
      .whereNull('o.deleted_at')
      .select([
        'u.id',
        db.raw("CONCAT(u.first_name, ' ', u.last_name) as name"),
        db.raw('COUNT(DISTINCT o.id) as orders'),
        db.raw('SUM(oi.total_price) as total')
      ])
      .groupBy('u.id', 'u.first_name', 'u.last_name')
      .orderByRaw('SUM(oi.total_price) DESC')
      .limit(10);

    res.json({
      success: true,
      data: {
        revenueByCategory: revenueByCategory.map(cat => ({
          id: cat.id,
          name: cat.name,
          revenue: parseFloat(cat.revenue) || 0,
          quantity: parseInt(cat.quantity) || 0
        })),
        ordersByStatus: ordersByStatus.map(status => ({
          status: status.status,
          count: parseInt(status.count) || 0
        })),
        topCustomers: topCustomers.map(customer => ({
          id: customer.id,
          name: customer.name,
          orders: parseInt(customer.orders) || 0,
          total: parseFloat(customer.total) || 0
        }))
      }
    });
  } catch (error) {
    console.error('Error getting charts:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des graphiques',
      error: error.message
    });
  }
};

/**
 * Get performance trends
 */
const getPerformanceTrends = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { period = '30d' } = req.query;

    // Get vendor stores
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          sales: [],
          orders: [],
          revenue: [],
          customers: []
        }
      });
    }

    // Calculate date range
    const now = new Date();
    let startDate;
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get daily trends
    const trends = await db('orders as o')
      .innerJoin('order_items as oi', 'o.id', 'oi.order_id')
      .innerJoin('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', startDate)
      .whereNull('o.deleted_at')
      .select([
        db.raw('DATE(o.created_at) as date'),
        db.raw('SUM(oi.total_price) as revenue'),
        db.raw('COUNT(DISTINCT o.id) as orders'),
        db.raw('COUNT(DISTINCT o.customer_id) as customers')
      ])
      .groupByRaw('DATE(o.created_at)')
      .orderByRaw('DATE(o.created_at) ASC');

    const trendsData = {
      sales: trends.map(t => ({
        date: t.date.toISOString().split('T')[0],
        value: parseFloat(t.revenue) || 0
      })),
      orders: trends.map(t => ({
        date: t.date.toISOString().split('T')[0],
        value: parseInt(t.orders) || 0
      })),
      revenue: trends.map(t => ({
        date: t.date.toISOString().split('T')[0],
        value: parseFloat(t.revenue) || 0
      })),
      customers: trends.map(t => ({
        date: t.date.toISOString().split('T')[0],
        value: parseInt(t.customers) || 0
      }))
    };

    res.json({
      success: true,
      data: trendsData
    });
  } catch (error) {
    console.error('Error getting performance trends:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tendances',
      error: error.message
    });
  }
};

/**
 * Get quick actions
 */
const getQuickActions = async (req, res) => {
  try {
    const quickActions = [
      {
        id: 'add-product',
        title: 'Ajouter un produit',
        description: 'Créer un nouveau produit',
        icon: 'add',
        action: 'navigate',
        url: '/vendor/products/new'
      },
      {
        id: 'view-orders',
        title: 'Voir les commandes',
        description: 'Consulter les commandes récentes',
        icon: 'shopping_cart',
        action: 'navigate',
        url: '/vendor/orders'
      },
      {
        id: 'manage-inventory',
        title: 'Gérer le stock',
        description: 'Mettre à jour les quantités',
        icon: 'inventory',
        action: 'navigate',
        url: '/vendor/inventory'
      }
    ];

    res.json({
      success: true,
      data: quickActions
    });
  } catch (error) {
    console.error('Error getting quick actions:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des actions rapides',
      error: error.message
    });
  }
};

/**
 * Get notifications
 */
const getNotifications = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const {
      limit = 20,
      offset = 0,
      unread_only = false,
      type = null,
      priority = null,
      store_id = null
    } = req.query;

    const notificationService = require('../services/vendorNotificationService');

    const result = await notificationService.getNotifications(vendorId, {
      limit: parseInt(limit),
      offset: parseInt(offset),
      unreadOnly: unread_only === 'true',
      type,
      priority,
      storeId: store_id
    });

    res.json({
      success: true,
      data: result.notifications,
      pagination: {
        total: result.total,
        unread: result.unread,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications',
      error: error.message
    });
  }
};

/**
 * Mark notification as read
 */
const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    const notificationService = require('../services/vendorNotificationService');
    const notification = await notificationService.markAsRead(id, vendorId);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Notification marquée comme lue',
      data: notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la notification',
      error: error.message
    });
  }
};

/**
 * Mark all notifications as read
 */
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const vendorId = req.user.id;

    const notificationService = require('../services/vendorNotificationService');
    const count = await notificationService.markAllAsRead(vendorId);

    res.json({
      success: true,
      message: 'Toutes les notifications marquées comme lues',
      data: { count }
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des notifications',
      error: error.message
    });
  }
};

/**
 * Get dashboard settings
 */
const getDashboardSettings = async (req, res) => {
  try {
    const vendorId = req.user.id;

    const settings = {
      widgets: [],
      layout: 'default',
      refreshInterval: 30000
    };

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error getting dashboard settings:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des paramètres',
      error: error.message
    });
  }
};

/**
 * Update dashboard settings
 */
const updateDashboardSettings = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { widgets, layout, refreshInterval } = req.body;

    res.json({
      success: true,
      message: 'Paramètres mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating dashboard settings:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des paramètres',
      error: error.message
    });
  }
};

/**
 * Get widgets
 */
const getWidgets = async (req, res) => {
  try {
    const vendorId = req.user.id;

    const widgets = [
      {
        id: 'sales-overview',
        title: 'Vue d\'ensemble des ventes',
        type: 'chart',
        position: { x: 0, y: 0, w: 6, h: 4 }
      },
      {
        id: 'recent-orders',
        title: 'Commandes récentes',
        type: 'table',
        position: { x: 6, y: 0, w: 6, h: 4 }
      }
    ];

    res.json({
      success: true,
      data: widgets
    });
  } catch (error) {
    console.error('Error getting widgets:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des widgets',
      error: error.message
    });
  }
};

/**
 * Update widgets
 */
const updateWidgets = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { widgets } = req.body;

    res.json({
      success: true,
      message: 'Widgets mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating widgets:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des widgets',
      error: error.message
    });
  }
};

/**
 * Export dashboard data
 */
const exportDashboardData = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { format = 'json', period = '30d' } = req.query;

    const data = {
      overview: {},
      stats: {},
      activities: []
    };

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error exporting dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'export des données',
      error: error.message
    });
  }
};

/**
 * Get notification stats
 */
const getNotificationStats = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const notificationService = require('../services/vendorNotificationService');

    const stats = await notificationService.getNotificationStats(vendorId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting notification stats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * Get unread notifications count
 */
const getUnreadCount = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const notificationService = require('../services/vendorNotificationService');

    const count = await notificationService.getUnreadCount(vendorId);

    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du compteur',
      error: error.message
    });
  }
};

/**
 * Archive notification
 */
const archiveNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    const notificationService = require('../services/vendorNotificationService');
    const notification = await notificationService.archiveNotification(id, vendorId);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Notification archivée',
      data: notification
    });
  } catch (error) {
    console.error('Error archiving notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'archivage de la notification',
      error: error.message
    });
  }
};

/**
 * Delete notification
 */
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    const notificationService = require('../services/vendorNotificationService');
    await notificationService.deleteNotification(id, vendorId);

    res.json({
      success: true,
      message: 'Notification supprimée'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la notification',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardOverview,
  getDashboardStats,
  getKPIs,
  getCharts,
  getRecentActivity,
  getActivityByType,
  getPerformanceMetrics,
  getPerformanceTrends,
  getQuickActions,
  getNotifications,
  getNotificationStats,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  archiveNotification,
  deleteNotification,
  getDashboardSettings,
  updateDashboardSettings,
  getWidgets,
  updateWidgets,
  exportDashboardData
};