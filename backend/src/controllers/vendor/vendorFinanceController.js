const db = require('../../config/database');
const { successResponse, errorResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');

/**
 * Helper function to get or create vendor entry
 * @param {string} userId - User ID
 * @returns {Promise<object>} Vendor record
 */
async function getOrCreateVendor(userId) {
  // Check if vendor entry exists
  let vendor = await db('vendors')
    .where('user_id', userId)
    .first();

  if (!vendor) {
    // Get user's store
    const store = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw new AppError('No store found for this vendor', 404);
    }

    // Get user details
    const user = await db('users')
      .where('id', userId)
      .first('first_name', 'last_name', 'email');

    // Create vendor entry
    const [newVendor] = await db('vendors')
      .insert({
        user_id: userId,
        store_id: store.id,
        business_name: store.name || `${user.first_name} ${user.last_name}`,
        business_type: 'individual',
        status: 'active',
        is_verified: true,
        verified_at: new Date(),
        commission_rate: store.commission_rate || 10.00
      })
      .returning('*');

    vendor = newVendor;
  }

  return vendor;
}

/**
 * @desc    Get vendor revenue summary
 * @route   GET /api/vendor/finances/revenue
 * @access  Private/Vendor
 */
exports.getRevenueSummary = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { dateFrom, dateTo } = req.query;

    // Get vendor's store to get commission rate
    const vendorStore = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .first('commission_rate');

    // Get commission rate from store or use platform default (10%)
    const commission_rate = vendorStore?.commission_rate
      ? parseFloat(vendorStore.commission_rate) / 100
      : 0.10;

    let query = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid');

    if (dateFrom) {
      query = query.where('o.created_at', '>=', dateFrom);
    }

    if (dateTo) {
      query = query.where('o.created_at', '<=', dateTo);
    }

    // Total revenue
    const [{ total_revenue }] = await query.clone()
      .sum('oi.total_price as total_revenue');

    // Commission calculation
    const total_commission = (total_revenue || 0) * commission_rate;
    const net_revenue = (total_revenue || 0) - total_commission;

    // Total orders
    const [{ total_orders }] = await query.clone()
      .countDistinct('o.id as total_orders');

    // Average order value
    const avg_order_value = total_revenue / total_orders || 0;

    // Calculate balances from actual order data
    // Pending balance: Orders paid but not yet confirmed by the client
    const pendingResult = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where(function () {
        this.whereIn('o.status', ['pending', 'processing', 'shipped', 'in_transit', 'out_for_delivery'])
          .orWhere(function () {
            this.where('o.status', 'delivered').whereNull('o.confirmed_at');
          });
      })
      .select(db.raw('SUM(oi.total_price * ?) as pending_balance_sum', [1 - commission_rate]))
      .first();
    const pending_balance_sum = pendingResult?.pending_balance_sum || 0;

    // Available balance: Orders delivered AND confirmed by the client (or auto-confirmed)
    const availableResult = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.status', 'delivered')
      .whereNotNull('o.confirmed_at') // Client must confirm receipt before funds are released
      .select(db.raw('SUM(oi.total_price * ?) as available_balance_sum', [1 - commission_rate]))
      .first();
    const available_balance_sum = availableResult?.available_balance_sum || 0;

    const pending_balance = parseFloat(pending_balance_sum) || 0;
    const available_balance_gross = parseFloat(available_balance_sum) || 0;

    // Get payout sums from vendor_payouts table
    const vendor = await getOrCreateVendor(vendorId);
    const payoutSums = await db('vendor_payouts')
      .where('vendor_id', vendor.id)
      .whereIn('status', ['pending', 'processing', 'approved', 'completed'])
      .select(
        db.raw('SUM(amount) as total_reserved'),
        db.raw("SUM(CASE WHEN status IN ('completed','approved') THEN net_amount ELSE 0 END) as total_withdrawn")
      )
      .first();
    const total_reserved = parseFloat(payoutSums?.total_reserved) || 0;
    const total_withdrawn = parseFloat(payoutSums?.total_withdrawn) || 0;

    // Les retraits demandés/effectués sont déduits du solde disponible
    const available_balance = Math.max(available_balance_gross - total_reserved, 0);

    // Revenue trend (last 30 days by day)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const revenueTrend = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', thirtyDaysAgo)
      .select(db.raw('DATE(o.created_at) as date'))
      .sum('oi.total_price as revenue')
      .groupBy(db.raw('DATE(o.created_at)'))
      .orderBy('date', 'asc');

    // Tendance mensuelle (6 derniers mois) pour le graphique d'évolution
    const monthlyRevenueTrend = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .whereRaw("o.created_at >= NOW() - INTERVAL '6 months'")
      .select(db.raw("TO_CHAR(o.created_at, 'YYYY-MM') as month"))
      .sum('oi.total_price as revenue')
      .groupBy(db.raw("TO_CHAR(o.created_at, 'YYYY-MM')"))
      .orderBy('month', 'asc');

    const monthlyPayouts = await db('vendor_payouts')
      .where('vendor_id', vendor.id)
      .whereIn('status', ['completed', 'approved'])
      .whereRaw("created_at >= NOW() - INTERVAL '6 months'")
      .select(db.raw("TO_CHAR(created_at, 'YYYY-MM') as month"))
      .sum('net_amount as total')
      .groupBy(db.raw("TO_CHAR(created_at, 'YYYY-MM')"))
      .orderBy('month', 'asc');

    successResponse(res, {
      total_revenue: parseFloat(total_revenue) || 0,
      total_commission: parseFloat(total_commission.toFixed(2)) || 0,
      net_revenue: parseFloat(net_revenue.toFixed(2)) || 0,
      commission_rate: commission_rate * 100,
      total_orders: parseInt(total_orders) || 0,
      avg_order_value: parseFloat(avg_order_value.toFixed(2)),
      pending_balance: parseFloat(pending_balance) || 0,
      available_balance: parseFloat(available_balance) || 0,
      total_withdrawn: parseFloat(total_withdrawn) || 0,
      revenue_trend: revenueTrend,
      monthly_revenue_trend: monthlyRevenueTrend,
      monthly_payouts: monthlyPayouts
    }, 'Revenue summary retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor balance
 * @route   GET /api/vendor/finances/balance
 * @access  Private/Vendor
 */
exports.getBalance = async (req, res, next) => {
  try {
    const vendorId = req.user.id;

    // Get vendor's store to get commission rate
    const vendorStore = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .first('commission_rate');

    // Get commission rate from store or use platform default (10%)
    const commission_rate = vendorStore?.commission_rate
      ? parseFloat(vendorStore.commission_rate) / 100
      : 0.10;

    // Pending balance: Orders paid but not yet confirmed by the client
    const pendingResult = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where(function () {
        this.whereIn('o.status', ['pending', 'processing', 'shipped', 'in_transit', 'out_for_delivery'])
          .orWhere(function () {
            this.where('o.status', 'delivered').whereNull('o.confirmed_at');
          });
      })
      .select(db.raw('SUM(oi.total_price * ?) as pending_balance_sum', [1 - commission_rate]))
      .first();
    const pending_balance_sum = pendingResult?.pending_balance_sum || 0;

    // Available balance: Orders delivered AND confirmed by the client (or auto-confirmed)
    const availableResult = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.status', 'delivered')
      .whereNotNull('o.confirmed_at') // Client must confirm receipt before funds are released
      .select(db.raw('SUM(oi.total_price * ?) as available_balance_sum', [1 - commission_rate]))
      .first();
    const available_balance_sum = availableResult?.available_balance_sum || 0;

    const pending_balance = parseFloat(pending_balance_sum) || 0;
    const available_balance_gross = parseFloat(available_balance_sum) || 0;

    // Get payout sums from vendor_payouts table
    const vendor = await getOrCreateVendor(vendorId);
    const payoutSums = await db('vendor_payouts')
      .where('vendor_id', vendor.id)
      .whereIn('status', ['pending', 'processing', 'approved', 'completed'])
      .select(
        db.raw('SUM(amount) as total_reserved'),
        db.raw("SUM(CASE WHEN status IN ('completed','approved') THEN net_amount ELSE 0 END) as total_withdrawn")
      )
      .first();
    const total_reserved = parseFloat(payoutSums?.total_reserved) || 0;
    const total_withdrawn = parseFloat(payoutSums?.total_withdrawn) || 0;

    // Les retraits demandés/effectués sont déduits du solde disponible
    const available_balance = Math.max(available_balance_gross - total_reserved, 0);

    // Recent transactions (from orders)
    const recentTransactions = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .select(
        'o.id',
        'o.order_number',
        'o.created_at',
        'o.status',
        db.raw('SUM(oi.total_price) as amount'),
        db.raw('SUM(oi.total_price * ?) as net_amount', [1 - commission_rate])
      )
      .groupBy('o.id', 'o.order_number', 'o.created_at', 'o.status')
      .orderBy('o.created_at', 'desc')
      .limit(10);

    successResponse(res, {
      pending_balance: pending_balance,
      available_balance: available_balance,
      total_withdrawn: total_withdrawn,
      recent_transactions: recentTransactions
    }, 'Balance retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor payouts
 * @route   GET /api/vendor/finances/payouts
 * @access  Private/Vendor
 */
exports.getPayouts = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { page = 1, limit = 20, status } = req.query;

    const vendor = await getOrCreateVendor(vendorId);

    // Build base query for payouts
    let baseQuery = db('vendor_payouts')
      .where('vendor_id', vendor.id);

    // Filter by status if provided
    if (status) {
      baseQuery = baseQuery.where('status', status);
    }

    // Get total count
    const [{ count: total }] = await baseQuery.clone().count('* as count');

    // Get paginated payouts
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const payouts = await baseQuery.clone()
      .select(
        'id',
        'amount',
        'currency',
        'fee',
        'net_amount',
        'payment_method',
        'payment_details',
        'status',
        'reviewed_by',
        'reviewed_at',
        'rejection_reason',
        'transaction_reference',
        'processed_at',
        'completed_at',
        'request_notes',
        'requested_at',
        'created_at',
        'updated_at'
      )
      .orderBy('requested_at', 'desc')
      .limit(parseInt(limit))
      .offset(offset);

    successResponse(res, {
      payouts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total),
        pages: Math.ceil(total / limit)
      }
    }, 'Payouts retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request payout
 * @route   POST /api/vendor/finances/payouts/request
 * @access  Private/Vendor
 */
exports.requestPayout = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { amount, payment_method_id, request_notes } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      throw new AppError('Invalid payout amount', 400);
    }

    if (!payment_method_id) {
      throw new AppError('Payment method is required', 400);
    }

    const vendor = await getOrCreateVendor(vendorId);

    // Get vendor's store to get commission rate
    const vendorStore = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .first('commission_rate');

    const commission_rate = vendorStore?.commission_rate
      ? parseFloat(vendorStore.commission_rate) / 100
      : 0.10;

    // Calculate available balance (only orders confirmed by the client)
    const availableResult = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.status', 'delivered')
      .whereNotNull('o.confirmed_at') // Client must confirm receipt before funds are released
      .select(db.raw('SUM(oi.total_price * ?) as available_balance_sum', [1 - commission_rate]))
      .first();

    const available_balance = parseFloat(availableResult?.available_balance_sum) || 0;

    // Subtract already withdrawn/reserved amount (montant brut demandé)
    const withdrawnResult = await db('vendor_payouts')
      .where('vendor_id', vendor.id)
      .whereIn('status', ['completed', 'approved', 'processing', 'pending'])
      .sum('amount as total_withdrawn')
      .first();
    const total_withdrawn = parseFloat(withdrawnResult?.total_withdrawn) || 0;

    const actual_available = available_balance - total_withdrawn;

    if (amount > actual_available) {
      throw new AppError(`Insufficient balance. Available: ${actual_available.toFixed(2)}`, 400);
    }

    // Get payment method details
    const paymentMethod = await db('vendor_payment_methods')
      .where('id', payment_method_id)
      .where('vendor_id', vendor.id)
      .where('status', 'active')
      .first();

    if (!paymentMethod) {
      throw new AppError('Payment method not found or inactive', 404);
    }

    // Calculate payout fee: 2% (min 100 FCFA, plafonné à 10% du montant)
    const feePercentage = 0.02; // 2%
    const minFee = 100;
    let fee = Math.min(Math.max(amount * feePercentage, minFee), amount * 0.10);
    fee = parseFloat(fee.toFixed(2));
    const net_amount = amount - fee;

    // Prepare payment details
    const payment_details = {
      method_type: paymentMethod.method_type,
      account_name: paymentMethod.account_name,
      account_number: paymentMethod.account_number,
      bank_name: paymentMethod.bank_name,
      mobile_number: paymentMethod.mobile_number,
      mobile_operator: paymentMethod.mobile_operator,
      paypal_email: paymentMethod.paypal_email
    };

    // Create payout request
    const [payout] = await db('vendor_payouts')
      .insert({
        vendor_id: vendor.id,
        amount: amount,
        currency: 'XOF',
        fee: fee,
        net_amount: net_amount,
        payment_method: paymentMethod.method_type,
        payment_details: JSON.stringify(payment_details),
        status: 'pending',
        request_notes: request_notes || null,
        requested_at: new Date()
      })
      .returning('*');

    successResponse(res, { payout }, 'Payout request submitted successfully. It will be reviewed shortly.', 201);

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a pending payout request
 * @route   POST /api/vendor/finances/payouts/:id/cancel
 * @access  Private/Vendor
 */
exports.cancelPayout = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const vendor = await getOrCreateVendor(vendorId);

    const payout = await db('vendor_payouts')
      .where({ id, vendor_id: vendor.id })
      .first();

    if (!payout) {
      throw new AppError('Payout request not found', 404);
    }

    if (payout.status !== 'pending') {
      throw new AppError(`Cette demande ne peut plus être annulée (statut : ${payout.status})`, 400);
    }

    await db('vendor_payouts')
      .where({ id })
      .update({ status: 'cancelled', updated_at: new Date() });

    successResponse(res, { payout_id: id, status: 'cancelled' }, 'Demande de retrait annulée');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor transactions
 * @route   GET /api/vendor/finances/transactions
 * @access  Private/Vendor
 */
exports.getTransactions = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { page = 1, limit = 20, type, dateFrom, dateTo } = req.query;

    const vendor = await getOrCreateVendor(vendorId);

    // Build transactions from multiple sources
    let transactions = [];

    // Get payout transactions
    const payouts = await db('vendor_payouts')
      .where('vendor_id', vendor.id)
      .select(
        'id',
        'amount',
        'net_amount',
        'status',
        'payment_method',
        'requested_at as date',
        db.raw("'payout' as type"),
        db.raw("'Payout Request' as description")
      )
      .orderBy('requested_at', 'desc');

    // Get order-based earnings
    let orderQuery = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .select(
        'o.id',
        'o.order_number as id',
        db.raw('SUM(oi.total_price) as amount'),
        'o.created_at as date',
        db.raw("'earning' as type"),
        db.raw("CONCAT('Order #', o.order_number) as description"),
        'o.status'
      )
      .groupBy('o.id', 'o.order_number', 'o.created_at', 'o.status')
      .orderBy('o.created_at', 'desc');

    if (dateFrom) {
      orderQuery = orderQuery.where('o.created_at', '>=', dateFrom);
    }
    if (dateTo) {
      orderQuery = orderQuery.where('o.created_at', '<=', dateTo);
    }

    const earnings = await orderQuery;

    // Combine transactions
    if (!type || type === 'all') {
      transactions = [...payouts, ...earnings];
    } else if (type === 'payout') {
      transactions = payouts;
    } else if (type === 'earning') {
      transactions = earnings;
    }

    // Sort by date
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Paginate
    const total = transactions.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const paginatedTransactions = transactions.slice(offset, offset + parseInt(limit));

    successResponse(res, {
      transactions: paginatedTransactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    }, 'Transactions retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get revenue chart data
 * @route   GET /api/vendor/finances/revenue-chart
 * @access  Private/Vendor
 */
exports.getRevenueChart = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { period = 'month' } = req.query;

    let dateFormat, dateFrom;

    switch (period) {
      case 'week':
        dateFormat = 'DATE(o.created_at)';
        dateFrom = new Date();
        dateFrom.setDate(dateFrom.getDate() - 7);
        break;
      case 'month':
        dateFormat = 'DATE(o.created_at)';
        dateFrom = new Date();
        dateFrom.setDate(dateFrom.getDate() - 30);
        break;
      case 'year':
        dateFormat = "TO_CHAR(o.created_at, 'YYYY-MM')";
        dateFrom = new Date();
        dateFrom.setFullYear(dateFrom.getFullYear() - 1);
        break;
      default:
        dateFormat = 'DATE(o.created_at)';
        dateFrom = new Date();
        dateFrom.setDate(dateFrom.getDate() - 30);
    }

    const chartData = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .where('s.owner_id', vendorId)
      .where('o.payment_status', 'paid')
      .where('o.created_at', '>=', dateFrom)
      .select(db.raw(`${dateFormat} as date`))
      .sum('oi.total_price as revenue')
      .select(db.raw('COUNT(DISTINCT o.id) as orders'))
      .groupBy(db.raw(dateFormat))
      .orderBy('date', 'asc');

    successResponse(res, { chart_data: chartData }, 'Revenue chart data retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payment methods
 * @route   GET /api/vendor/finances/payment-methods
 * @access  Private/Vendor
 */
exports.getPaymentMethods = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const vendor = await getOrCreateVendor(vendorId);

    const paymentMethods = await db('vendor_payment_methods')
      .where('vendor_id', vendor.id)
      .select(
        'id',
        'method_type',
        'account_name',
        'account_number',
        'bank_name',
        'mobile_number',
        'mobile_operator',
        'paypal_email',
        'is_verified',
        'status',
        'is_default',
        'created_at',
        'updated_at'
      )
      .orderBy('is_default', 'desc')
      .orderBy('created_at', 'desc');

    successResponse(res, { payment_methods: paymentMethods }, 'Payment methods retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add payment method
 * @route   POST /api/vendor/finances/payment-methods
 * @access  Private/Vendor
 */
exports.addPaymentMethod = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const {
      method_type,
      account_name,
      account_number,
      bank_name,
      bank_code,
      mobile_number,
      mobile_operator,
      paypal_email,
      wallet_address,
      wallet_type,
      is_default
    } = req.body;

    // Validation
    if (!method_type) {
      throw new AppError('Payment method type is required', 400);
    }

    // Validate based on method type
    if (method_type === 'bank_account' && (!account_name || !account_number || !bank_name)) {
      throw new AppError('Bank account details are incomplete', 400);
    }

    if (method_type === 'mobile_money' && (!mobile_number || !mobile_operator)) {
      throw new AppError('Mobile money details are incomplete', 400);
    }

    if (method_type === 'paypal' && !paypal_email) {
      throw new AppError('PayPal email is required', 400);
    }

    const vendor = await getOrCreateVendor(vendorId);

    // If setting as default, unset other defaults
    if (is_default) {
      await db('vendor_payment_methods')
        .where('vendor_id', vendor.id)
        .update({ is_default: false });
    }

    // Create payment method
    const [paymentMethod] = await db('vendor_payment_methods')
      .insert({
        vendor_id: vendor.id,
        method_type,
        account_name: account_name || null,
        account_number: account_number || null,
        bank_name: bank_name || null,
        bank_code: bank_code || null,
        mobile_number: mobile_number || null,
        mobile_operator: mobile_operator || null,
        paypal_email: paypal_email || null,
        wallet_address: wallet_address || null,
        wallet_type: wallet_type || null,
        is_default: is_default || false,
        status: 'active',
        is_verified: true
      })
      .returning('*');

    successResponse(res, { payment_method: paymentMethod }, 'Payment method added successfully', 201);

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete payment method
 * @route   DELETE /api/vendor/finances/payment-methods/:id
 * @access  Private/Vendor
 */
exports.deletePaymentMethod = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const vendor = await getOrCreateVendor(vendorId);

    // Check if payment method exists and belongs to vendor
    const paymentMethod = await db('vendor_payment_methods')
      .where('id', id)
      .where('vendor_id', vendor.id)
      .first();

    if (!paymentMethod) {
      throw new AppError('Payment method not found', 404);
    }

    // Delete payment method
    await db('vendor_payment_methods')
      .where('id', id)
      .delete();

    successResponse(res, null, 'Payment method deleted successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export financial data
 * @route   GET /api/vendor/finances/export
 * @access  Private/Vendor
 */
exports.exportFinancialData = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { format = 'csv', type = 'transactions', dateFrom, dateTo } = req.query;
    const vendor = await getOrCreateVendor(vendorId);

    let query;

    if (type === 'transactions') {
      query = db('orders as o')
        .join('order_items as oi', 'o.id', 'oi.order_id')
        .join('products as p', 'oi.product_id', 'p.id')
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .where('o.payment_status', 'paid')
        .select(
          'o.id',
          'o.order_number',
          'o.created_at',
          'oi.subtotal',
          'p.name as product_name',
          'oi.quantity'
        );
    } else if (type === 'payouts') {
      query = db('vendor_payouts')
        .where('vendor_id', vendor.id)
        .select('*');
    } else {
      query = db('vendor_balances')
        .where('vendor_id', vendor.id)
        .select('*');
    }

    if (dateFrom) query = query.where('created_at', '>=', dateFrom);
    if (dateTo) query = query.where('created_at', '<=', dateTo);

    const data = await query.orderBy('created_at', 'desc');

    if (format === 'csv') {
      let csvHeader, csvRows;

      if (type === 'transactions') {
        csvHeader = 'Order Number,Date,Product,Quantity,Amount\n';
        csvRows = data.map(d => [
          d.order_number,
          new Date(d.created_at).toLocaleDateString(),
          `"${(d.product_name || '').replace(/"/g, '""')}"`,
          d.quantity,
          d.subtotal
        ].join(',')).join('\n');
      } else if (type === 'payouts') {
        csvHeader = 'ID,Amount,Status,Method,Date\n';
        csvRows = data.map(d => [
          d.id,
          d.amount,
          d.status,
          d.payment_method || '',
          new Date(d.created_at).toLocaleDateString()
        ].join(',')).join('\n');
      } else {
        csvHeader = 'ID,Balance,Currency,Date\n';
        csvRows = data.map(d => [
          d.id,
          d.available_balance,
          d.currency || 'XOF',
          new Date(d.created_at).toLocaleDateString()
        ].join(',')).join('\n');
      }

      const csvContent = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="finances_${type}_${Date.now()}.csv"`);
      res.send('\uFEFF' + csvContent);
    } else {
      successResponse(res, { data }, 'Financial data exported successfully');
    }

  } catch (error) {
    next(error);
  }
};
