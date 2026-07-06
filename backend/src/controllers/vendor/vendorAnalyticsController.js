const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');

/**
 * @desc    Get analytics dashboard overview
 * @route   GET /api/vendor/analytics/dashboard
 * @access  Private/Vendor
 */
exports.getAnalyticsDashboard = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { period = '30' } = req.query; // Default last 30 days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Total sales and revenue
    const [salesData] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .select(
        db.raw('COUNT(DISTINCT o.id) as total_orders'),
        db.raw('SUM(oi.total_price) as total_revenue'),
        db.raw('SUM(oi.quantity) as total_items_sold'),
        db.raw('AVG(o.total_amount) as average_order_value')
      );

    // Product performance
    const [productData] = await db('products as p')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .select(
        db.raw('COUNT(*) as total_products'),
        db.raw('COUNT(CASE WHEN p.stock_quantity = 0 THEN 1 END) as out_of_stock'),
        db.raw('COUNT(CASE WHEN p.stock_quantity < p.low_stock_threshold THEN 1 END) as low_stock')
      );

    // Customer metrics
    const [customerData] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.created_at', '>=', startDate)
      .select(
        db.raw('COUNT(DISTINCT o.customer_id) as total_customers')
      );

    // Revenue trend (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const revenueTrend = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', sevenDaysAgo)
      .select(db.raw("DATE(o.created_at) as date"))
      .sum('oi.total_price as revenue')
      .countDistinct('o.id as orders')
      .groupBy(db.raw('DATE(o.created_at)'))
      .orderBy('date', 'asc');

    // Top products
    const topProducts = await db('order_items as oi')
      .join('orders as o', 'oi.order_id', 'o.id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .select('p.id', 'p.name', 'p.primary_image')
      .sum('oi.quantity as units_sold')
      .sum('oi.total_price as revenue')
      .groupBy('p.id')
      .orderBy('revenue', 'desc')
      .limit(5);

    successResponse(res, {
      period: parseInt(period),
      sales: {
        total_orders: parseInt(salesData.total_orders) || 0,
        total_revenue: parseFloat(salesData.total_revenue) || 0,
        total_items_sold: parseInt(salesData.total_items_sold) || 0,
        average_order_value: parseFloat(salesData.average_order_value) || 0
      },
      products: {
        total: parseInt(productData.total_products) || 0,
        out_of_stock: parseInt(productData.out_of_stock) || 0,
        low_stock: parseInt(productData.low_stock) || 0
      },
      customers: {
        total: parseInt(customerData.total_customers) || 0
      },
      revenue_trend: revenueTrend,
      top_products: topProducts
    }, 'Analytics dashboard retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get sales analytics
 * @route   GET /api/vendor/analytics/sales
 * @access  Private/Vendor
 */
exports.getSalesAnalytics = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { period = '30d' } = req.query;

    // Parse period to get date range
    const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : period === '1y' ? 365 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    let query = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate);

    // Total sales
    const [{ total_sales, total_revenue }] = await query.clone()
      .select(
        db.raw('COUNT(DISTINCT o.id) as total_sales'),
        db.raw('SUM(oi.total_price) as total_revenue')
      );

    // Average order value
    const averageOrderValue = total_sales > 0 ? (total_revenue / total_sales) : 0;

    // Daily sales for chart
    const dailySales = await query.clone()
      .select(
        db.raw('DATE(o.created_at) as date'),
        db.raw('SUM(oi.total_price) as revenue'),
        db.raw('COUNT(DISTINCT o.id) as orders'),
        db.raw('COUNT(DISTINCT o.customer_id) as customers')
      )
      .groupBy(db.raw('DATE(o.created_at)'))
      .orderBy('date', 'asc');

    // Top selling products
    const topProducts = await query.clone()
      .select(
        'p.id as product_id',
        'p.name',
        'p.primary_image as image'
      )
      .sum('oi.quantity as sales')
      .sum('oi.total_price as revenue')
      .groupBy('p.id', 'p.name', 'p.primary_image')
      .orderBy('revenue', 'desc')
      .limit(10);

    // Add growth to top products (0 for now, would need previous period data)
    const topProductsWithGrowth = topProducts.map(p => ({
      ...p,
      sales: parseInt(p.sales) || 0,
      revenue: parseFloat(p.revenue) || 0,
      growth: 0
    }));

    // Conversion rate (orders / views) - use product_views if exists
    let conversionRate = 0;
    const viewsExists = await db.schema.hasTable('product_views');
    if (viewsExists) {
      const [{ total_views }] = await db('product_views as pv')
        .join('products as p', 'pv.product_id', 'p.id')
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .where('pv.created_at', '>=', startDate)
        .count('* as total_views');

      conversionRate = total_views > 0 ? ((total_sales / total_views) * 100) : 0;
    }

    successResponse(res, {
      period: period,
      totalRevenue: parseFloat(total_revenue) || 0,
      totalOrders: parseInt(total_sales) || 0,
      averageOrderValue: parseFloat(averageOrderValue.toFixed(2)),
      growthRate: 0, // Would need previous period data
      conversionRate: parseFloat(conversionRate.toFixed(2)),
      dailySales: dailySales.map(d => ({
        date: d.date,
        revenue: parseFloat(d.revenue) || 0,
        orders: parseInt(d.orders) || 0,
        customers: parseInt(d.customers) || 0
      })),
      topProducts: topProductsWithGrowth
    }, 'Sales analytics retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get product analytics
 * @route   GET /api/vendor/analytics/products
 * @access  Private/Vendor
 */
exports.getProductPerformance = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { period = '30d' } = req.query;

    // Parse period
    const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : period === '1y' ? 365 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Total products count
    const [{ total_products, active_products }] = await db('products as p')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .select(
        db.raw('COUNT(*) as total_products'),
        db.raw('COUNT(CASE WHEN p.status = ? THEN 1 END) as active_products', ['active'])
      );

    // Total views and sales
    const viewsExists = await db.schema.hasTable('product_views');
    let total_views = 0;
    if (viewsExists) {
      const [{ views }] = await db('product_views as pv')
        .join('products as p', 'pv.product_id', 'p.id')
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .where('pv.created_at', '>=', startDate)
        .count('* as views');
      total_views = parseInt(views) || 0;
    }

    const [{ total_sales }] = await db('order_items as oi')
      .join('orders as o', 'oi.order_id', 'o.id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .sum('oi.quantity as total_sales');

    const conversionRate = total_views > 0 ? ((total_sales / total_views) * 100) : 0;

    // Top performing products
    let topPerformingProducts = [];
    if (viewsExists) {
      topPerformingProducts = await db('products as p')
        .leftJoin('order_items as oi', function() {
          this.on('p.id', '=', 'oi.product_id')
              .andOn(db.raw('oi.order_id IN (SELECT id FROM orders WHERE payment_status = ? AND created_at >= ?)', ['paid', startDate]));
        })
        .leftJoin('product_views as pv', function() {
          this.on('p.id', '=', 'pv.product_id')
              .andOn('pv.created_at', '>=', db.raw('?', [startDate]));
        })
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .select(
          'p.id as product_id',
          'p.name',
          'p.primary_image as image'
        )
        .countDistinct('pv.id as views')
        .sum('oi.quantity as sales')
        .sum('oi.total_price as revenue')
        .groupBy('p.id', 'p.name', 'p.primary_image')
        .orderBy('revenue', 'desc')
        .limit(10);
    } else {
      topPerformingProducts = await db('products as p')
        .leftJoin('order_items as oi', function() {
          this.on('p.id', '=', 'oi.product_id')
              .andOn(db.raw('oi.order_id IN (SELECT id FROM orders WHERE payment_status = ? AND created_at >= ?)', ['paid', startDate]));
        })
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .select(
          'p.id as product_id',
          'p.name',
          'p.primary_image as image'
        )
        .select(db.raw('0 as views'))
        .sum('oi.quantity as sales')
        .sum('oi.total_price as revenue')
        .groupBy('p.id', 'p.name', 'p.primary_image')
        .orderBy('revenue', 'desc')
        .limit(10);
    }

    const topPerformingWithMetrics = topPerformingProducts.map(p => {
      const views = parseInt(p.views) || 0;
      const sales = parseInt(p.sales) || 0;
      const revenue = parseFloat(p.revenue) || 0;
      return {
        product_id: p.product_id,
        name: p.name,
        image: p.image,
        views,
        sales,
        revenue,
        conversion_rate: views > 0 ? parseFloat(((sales / views) * 100).toFixed(2)) : 0,
        growth: 0 // Would need previous period data
      };
    });

    successResponse(res, {
      period,
      totalProducts: parseInt(total_products) || 0,
      activeProducts: parseInt(active_products) || 0,
      totalViews: total_views,
      totalSales: parseInt(total_sales) || 0,
      conversionRate: parseFloat(conversionRate.toFixed(2)),
      topPerformingProducts: topPerformingWithMetrics
    }, 'Product analytics retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get customer insights
 * @route   GET /api/vendor/analytics/customers
 * @access  Private/Vendor
 */
exports.getCustomerInsights = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { period = '30d' } = req.query;

    // Parse period to get date range
    const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : period === '1y' ? 365 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Total customers (all time)
    const [{ total_customers }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .countDistinct('o.customer_id as total_customers');

    // New customers in period (first order in this period)
    const [{ new_customers }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .whereRaw('o.customer_id NOT IN (SELECT DISTINCT customer_id FROM orders WHERE created_at < ? AND payment_status = ?)', [startDate, 'paid'])
      .countDistinct('o.customer_id as new_customers');

    // Returning customers (had orders before this period and also in this period)
    const [{ returning_customers }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .whereRaw('o.customer_id IN (SELECT DISTINCT customer_id FROM orders WHERE created_at < ? AND payment_status = ?)', [startDate, 'paid'])
      .countDistinct('o.customer_id as returning_customers');

    // Customer growth rate
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - periodDays);

    const [{ previous_period_customers }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', previousStartDate)
      .where('o.created_at', '<', startDate)
      .countDistinct('o.customer_id as previous_period_customers');

    const currentPeriodCustomers = parseInt(new_customers) + parseInt(returning_customers);
    const customerGrowth = previous_period_customers > 0
      ? (((currentPeriodCustomers - previous_period_customers) / previous_period_customers) * 100)
      : 0;

    // Average order value
    const [{ total_revenue, total_orders }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .select(
        db.raw('SUM(oi.total_price) as total_revenue'),
        db.raw('COUNT(DISTINCT o.id) as total_orders')
      );

    const averageOrderValue = total_orders > 0 ? (total_revenue / total_orders) : 0;

    // Customer lifetime value (average total spent per customer)
    let customer_lifetime_value = 0;
    try {
      const lifetimeResult = await db
        .select(db.raw('AVG(customer_total) as customer_lifetime_value'))
        .from(db.raw(`(
          SELECT o.customer_id, SUM(oi.total_price) as customer_total
          FROM orders o
          JOIN order_items oi ON o.id = oi.order_id
          JOIN products p ON oi.product_id = p.id
          JOIN stores s ON p.store_id = s.id
          WHERE s.owner_id = ? AND o.payment_status = ?
          GROUP BY o.customer_id
        ) as customer_totals`, [vendorId, 'paid']))
        .first();

      customer_lifetime_value = parseFloat(lifetimeResult?.customer_lifetime_value) || 0;
    } catch (error) {
      customer_lifetime_value = 0;
    }

    // Retention rate (customers who made purchases in both periods)
    const [{ retained_customers }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', startDate)
      .whereRaw('o.customer_id IN (SELECT DISTINCT customer_id FROM orders o2 JOIN order_items oi2 ON o2.id = oi2.order_id JOIN products p2 ON oi2.product_id = p2.id JOIN stores s2 ON p2.store_id = s2.id WHERE s2.owner_id = ? AND o2.payment_status = ? AND o2.created_at >= ? AND o2.created_at < ?)', [vendorId, 'paid', previousStartDate, startDate])
      .countDistinct('o.customer_id as retained_customers');

    const retentionRate = previous_period_customers > 0
      ? ((retained_customers / previous_period_customers) * 100)
      : 0;

    // Top customers
    const topCustomersData = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('users as u', 'o.customer_id', 'u.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .select(
        'u.id as customer_id',
        db.raw("CONCAT(u.first_name, ' ', u.last_name) as name"),
        'u.email'
      )
      .countDistinct('o.id as total_orders')
      .sum('oi.total_price as total_spent')
      .max('o.created_at as last_order_date')
      .groupBy('u.id', 'u.first_name', 'u.last_name', 'u.email')
      .orderBy('total_spent', 'desc')
      .limit(10);

    // Geographic distribution (by city/country from user_addresses or users table)
    const addressesExists = await db.schema.hasTable('user_addresses');
    let geographicDistribution = [];

    if (addressesExists) {
      geographicDistribution = await db('orders as o')
        .join('order_items as oi', 'o.id', 'oi.order_id')
        .join('products as p', 'oi.product_id', 'p.id')
        .leftJoin('user_addresses as ua', function() {
          this.on('o.customer_id', '=', 'ua.user_id')
              .andOn('ua.is_default', '=', db.raw('?', [true]));
        })
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .where('o.payment_status', 'paid')
        .select(
          db.raw('COALESCE(ua.country, ?) as country', ['Unknown']),
          db.raw('ua.state as region')
        )
        .countDistinct('o.customer_id as customers')
        .sum('oi.total_price as revenue')
        .groupBy('ua.country', 'ua.state')
        .orderBy('customers', 'desc')
        .limit(10);
    } else {
      // Fallback if no addresses table
      geographicDistribution = [{
        country: 'Unknown',
        region: null,
        customers: parseInt(total_customers) || 0,
        revenue: parseFloat(total_revenue) || 0
      }];
    }

    successResponse(res, {
      period,
      totalCustomers: parseInt(total_customers) || 0,
      newCustomers: parseInt(new_customers) || 0,
      returningCustomers: parseInt(returning_customers) || 0,
      customerGrowth: parseFloat(customerGrowth.toFixed(2)),
      averageOrderValue: parseFloat(averageOrderValue.toFixed(2)),
      customerLifetimeValue: parseFloat(customer_lifetime_value) || 0,
      retentionRate: parseFloat(retentionRate.toFixed(2)),
      topCustomers: topCustomersData.map(c => ({
        customer_id: c.customer_id,
        name: c.name,
        email: c.email,
        total_orders: parseInt(c.total_orders) || 0,
        total_spent: parseFloat(c.total_spent) || 0,
        last_order_date: c.last_order_date
      })),
      geographicDistribution: geographicDistribution.map(g => ({
        country: g.country,
        region: g.region,
        customers: parseInt(g.customers) || 0,
        revenue: parseFloat(g.revenue) || 0
      }))
    }, 'Customer insights retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get traffic sources
 * @route   GET /api/vendor/analytics/traffic
 * @access  Private/Vendor
 */
exports.getTrafficSources = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const viewsExists = await db.schema.hasTable('product_views');

    if (!viewsExists) {
      return successResponse(res, {
        traffic_sources: [],
        traffic_by_device: [],
        traffic_trend: []
      }, 'Traffic sources retrieved successfully');
    }

    // Traffic by source
    const trafficSources = await db('product_views as pv')
      .join('products as p', 'pv.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .select('pv.source')
      .count('* as views')
      .groupBy('pv.source')
      .orderBy('views', 'desc');

    // Traffic by device
    const trafficByDevice = await db('product_views as pv')
      .join('products as p', 'pv.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .select('pv.device_type')
      .count('* as views')
      .groupBy('pv.device_type')
      .orderBy('views', 'desc');

    // Traffic trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trafficTrend = await db('product_views as pv')
      .join('products as p', 'pv.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('pv.created_at', '>=', thirtyDaysAgo)
      .select(db.raw('DATE(pv.created_at) as date'))
      .count('* as views')
      .groupBy(db.raw('DATE(pv.created_at)'))
      .orderBy('date', 'asc');

    successResponse(res, {
      traffic_sources: trafficSources,
      traffic_by_device: trafficByDevice,
      traffic_trend: trafficTrend
    }, 'Traffic sources retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get conversion rates
 * @route   GET /api/vendor/analytics/conversions
 * @access  Private/Vendor
 */
exports.getConversionRates = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const viewsExists = await db.schema.hasTable('product_views');

    if (!viewsExists) {
      return successResponse(res, {
        view_to_cart_rate: 0,
        cart_to_order_rate: 0,
        overall_conversion_rate: 0,
        funnel: [
          { step: 'Views', count: 0, rate: 100 },
          { step: 'Add to Cart', count: 0, rate: 0 },
          { step: 'Orders', count: 0, rate: 0 }
        ]
      }, 'Conversion rates retrieved successfully');
    }

    // Views to cart
    const [{ total_views }] = await db('product_views as pv')
      .join('products as p', 'pv.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .count('* as total_views');

    const [{ added_to_cart }] = await db('cart_items as ci')
      .join('products as p', 'ci.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .countDistinct('ci.id as added_to_cart');

    const viewToCartRate = total_views > 0 ? 
      ((added_to_cart / total_views) * 100).toFixed(2) : 0;

    // Cart to order
    const [{ total_orders }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .countDistinct('o.id as total_orders');

    const cartToOrderRate = added_to_cart > 0 ? 
      ((total_orders / added_to_cart) * 100).toFixed(2) : 0;

    // Overall conversion rate
    const overallRate = total_views > 0 ? 
      ((total_orders / total_views) * 100).toFixed(2) : 0;

    // Conversion funnel
    const funnel = [
      { step: 'Views', count: parseInt(total_views) || 0, rate: 100 },
      { step: 'Add to Cart', count: parseInt(added_to_cart) || 0, rate: parseFloat(viewToCartRate) },
      { step: 'Orders', count: parseInt(total_orders) || 0, rate: parseFloat(overallRate) }
    ];

    successResponse(res, {
      view_to_cart_rate: parseFloat(viewToCartRate),
      cart_to_order_rate: parseFloat(cartToOrderRate),
      overall_conversion_rate: parseFloat(overallRate),
      funnel
    }, 'Conversion rates retrieved successfully');

  } catch (error) {
    next(error);
  }
};
