const db = require('../../config/database');
const { successResponse, errorResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');
const emailService = require('../../services/emailService');

/**
 * Envoyer l'email de suivi au client après un changement de statut (non bloquant)
 */
const sendStatusEmailToCustomer = async (orderId, status, trackingInfo = {}) => {
  try {
    const order = await db('orders as o')
      .leftJoin('users as u', 'o.customer_id', 'u.id')
      .where('o.id', orderId)
      .select(
        'o.order_number',
        'o.customer_email',
        'u.email as user_email',
        'u.first_name'
      )
      .first();

    const email = order?.user_email || order?.customer_email;
    if (!email) return;

    await emailService.sendOrderStatusUpdateEmail(
      email,
      order.first_name || 'Client',
      order.order_number,
      status,
      trackingInfo
    );
  } catch (err) {
    console.error(`❌ Erreur envoi email statut commande ${orderId}:`, err.message);
  }
};

/**
 * @desc    Get vendor orders
 * @route   GET /api/vendor/orders
 * @access  Private/Vendor
 */
exports.getVendorOrders = async (req, res, next) => {
  try {
    // For orders, we use stores.owner_id which is the user_id
    const userId = req.user.id;
    const {
      page = 1,
      limit = 20,
      status,
      search,
      dateFrom,
      dateTo,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    const offset = (page - 1) * limit;

    // Get vendor's store IDs first (optimized query)
    const storeIds = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .pluck('id');

    if (storeIds.length === 0) {
      return successResponse(res, {
        orders: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          pages: 0
        }
      }, 'No orders found');
    }

    // Get order IDs that contain vendor's products (optimized)
    const vendorOrderIds = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .distinct('oi.order_id')
      .pluck('oi.order_id');

    if (vendorOrderIds.length === 0) {
      return successResponse(res, {
        orders: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          pages: 0
        }
      }, 'No orders found');
    }

    // Build query for orders (without heavy joins)
    let query = db('orders as o')
      .leftJoin('users as u', 'o.customer_id', 'u.id')
      .whereIn('o.id', vendorOrderIds)
      .select(
        'o.id',
        'o.order_number',
        'o.customer_id',
        'o.status',
        'o.payment_status',
        'o.total_amount',
        'o.created_at',
        'o.delivery_address',
        'o.billing_address',
        'o.payment_method',
        'o.tracking_number',
        'o.carrier',
        'o.admin_notes',
        'o.customer_name',
        'o.customer_phone',
        'o.customer_email',
        'u.first_name as customer_first_name',
        'u.last_name as customer_last_name',
        'u.email as customer_email_user',
        'u.phone as customer_phone_user'
      );

    // Filters
    if (status) {
      query = query.where('o.status', status);
    }

    if (search) {
      query = query.where(function() {
        this.where('o.order_number', 'like', `%${search}%`)
            .orWhere('o.customer_name', 'like', `%${search}%`)
            .orWhere('o.customer_email', 'like', `%${search}%`);
      });
    }

    if (dateFrom) {
      query = query.where('o.created_at', '>=', dateFrom);
    }

    if (dateTo) {
      query = query.where('o.created_at', '<=', dateTo);
    }

    // Get total count (sans les colonnes du select, juste pour compter)
    const countQuery = db('orders as o')
      .whereIn('o.id', vendorOrderIds);
    
    if (status) {
      countQuery.where('o.status', status);
    }
    if (search) {
      countQuery.where(function() {
        this.where('o.order_number', 'like', `%${search}%`)
            .orWhere('o.customer_name', 'like', `%${search}%`)
            .orWhere('o.customer_email', 'like', `%${search}%`);
      });
    }
    if (dateFrom) {
      countQuery.where('o.created_at', '>=', dateFrom);
    }
    if (dateTo) {
      countQuery.where('o.created_at', '<=', dateTo);
    }
    
    const countResult = await countQuery.count('* as count').first();
    const total = countResult ? parseInt(countResult.count) : 0;

    // Apply sorting and pagination
    const orders = await query
      .orderBy(sortBy, sortOrder)
      .limit(limit)
      .offset(offset);

    // Get order IDs
    const orderIds = orders.map(o => o.id);

    // Get all items for these orders in one query
    const allItems = orderIds.length > 0 ? await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('oi.order_id', orderIds)
      .whereIn('p.store_id', storeIds)
      .select(
        'oi.order_id',
        'oi.id',
        'oi.product_id',
        'p.name as product_name',
        'p.primary_image as product_image',
        'p.sku',
        'oi.quantity',
        'oi.unit_price as price',
        'oi.total_price as subtotal',
        'oi.variant_name', // Nom de la variante (ex: "Rouge - Taille M")
        'p.weight'
      ) : [];

    // Group items by order_id
    const itemsByOrderId = allItems.reduce((acc, item) => {
      if (!acc[item.order_id]) {
        acc[item.order_id] = [];
      }
      acc[item.order_id].push(item);
      return acc;
    }, {});

    // Build orders with details
    const ordersWithDetails = orders.map(order => {
      const items = itemsByOrderId[order.id] || [];
      const itemsCount = items.length;
      const totalItems = items.reduce((sum, item) => sum + parseInt(item.quantity || 0), 0);
      
      const customer = {
        id: order.customer_id,
        first_name: order.customer_first_name,
        last_name: order.customer_last_name,
        email: order.customer_email_user || order.customer_email,
        phone: order.customer_phone_user || order.customer_phone
      };

      // Parser l'adresse de livraison si c'est du JSON
      let deliveryAddress = order.delivery_address;
      if (typeof deliveryAddress === 'string') {
        try {
          deliveryAddress = JSON.parse(deliveryAddress);
        } catch (e) {
          // Si ce n'est pas du JSON, garder tel quel
        }
      }

      // Parser l'adresse de facturation si c'est du JSON
      let billingAddress = order.billing_address;
      if (typeof billingAddress === 'string') {
        try {
          billingAddress = JSON.parse(billingAddress);
        } catch (e) {
          // Si ce n'est pas du JSON, garder tel quel
        }
      }

      return {
        id: order.id,
        order_number: order.order_number,
        customer_id: order.customer_id,
        status: order.status,
        payment_status: order.payment_status,
        total_amount: order.total_amount,
        created_at: order.created_at,
        items_count: itemsCount,
        total_items: totalItems,
        customer,
        items,
        delivery_address: deliveryAddress,
        billing_address: billingAddress,
        shipping_address: deliveryAddress, // Alias pour compatibilité frontend
        payment_method: order.payment_method,
        tracking_number: order.tracking_number,
        carrier: order.carrier,
        admin_notes: order.admin_notes,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        customer_email: order.customer_email
      };
    });

    successResponse(res, {
      orders: ordersWithDetails,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total),
        pages: Math.ceil(total / limit)
      }
    }, 'Orders retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single vendor order
 * @route   GET /api/vendor/orders/:id
 * @access  Private/Vendor
 */
exports.getVendorOrder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      throw new AppError('No store found for this vendor', 403);
    }

    const order = await db('orders')
      .where('id', id)
      .first();

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Verify this order has items from this vendor's stores
    const vendorItems = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .where('oi.order_id', id)
      .whereIn('p.store_id', storeIds)
      .select('oi.*');

    if (vendorItems.length === 0) {
      throw new AppError('You do not have access to this order', 403);
    }

    // Get customer details
    const customer = await db('users')
      .where('id', order.customer_id)
      .select('id', 'first_name', 'last_name', 'email', 'phone')
      .first();

    // Get all items (only vendor's products)
    const items = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .where('oi.order_id', id)
      .whereIn('p.store_id', storeIds)
      .select(
        'oi.*',
        'p.name as product_name',
        'p.primary_image',
        'p.sku'
      );

    // Get order timeline
    const timeline = await db('order_status_history')
      .where('order_id', id)
      .orderBy('created_at', 'desc')
      .select('*');

    successResponse(res, {
      order: {
        ...order,
        customer,
        delivery_address: order.delivery_address,
        billing_address: order.billing_address,
        items,
        timeline
      }
    }, 'Order retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status
 * @route   PATCH /api/vendor/orders/:id/status
 * @access  Private/Vendor
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { 
      status, 
      notes, 
      tracking_number, 
      carrier, 
      tracking_url, 
      shipping_date, 
      estimated_delivery_date,
      custom_carrier_name,
      custom_carrier_phone,
      custom_carrier_email
    } = req.body;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      throw new AppError('No store found for this vendor', 403);
    }

    // Verify vendor has access to this order
    const vendorItems = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .where('oi.order_id', id)
      .whereIn('p.store_id', storeIds)
      .first();

    if (!vendorItems) {
      throw new AppError('You do not have access to this order', 403);
    }

    // Validate status is provided
    if (!status) {
      throw new AppError('Status is required', 400);
    }

    // Valid status transitions for vendors
    // Note: 'paid' is typically set by payment system, but vendors can set it manually
    const validStatuses = ['pending', 'paid', 'confirmed', 'processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid order status: "${status}". Valid statuses are: ${validStatuses.join(', ')}`, 400);
    }

    // Validate tracking info when shipping
    if (status === 'shipped') {
      if (!tracking_number) {
        throw new AppError('Tracking number is required when shipping an order', 400);
      }
      if (!carrier) {
        throw new AppError('Carrier is required when shipping an order', 400);
      }
    }

    // Get current order status first
    const currentOrder = await db('orders')
      .where('id', id)
      .select('status')
      .first();

    if (!currentOrder) {
      throw new AppError('Order not found', 404);
    }

    await db.transaction(async (trx) => {
      // Prepare update data
      const updateData = {
        status,
        updated_at: db.fn.now()
      };

      // Add shipping info if provided
      if (tracking_number) updateData.tracking_number = tracking_number;
      if (carrier) updateData.carrier = carrier;
      if (tracking_url) updateData.tracking_url = tracking_url;
      if (estimated_delivery_date) updateData.estimated_delivery_date = estimated_delivery_date;
      
      // Add custom carrier info if provided
      if (custom_carrier_name) updateData.custom_carrier_name = custom_carrier_name;
      if (custom_carrier_phone) updateData.custom_carrier_phone = custom_carrier_phone;
      if (custom_carrier_email) updateData.custom_carrier_email = custom_carrier_email;

      // Update order status
      await trx('orders')
        .where('id', id)
        .update(updateData);

      // Add to status history
      await trx('order_status_history').insert({
        order_id: id,
        old_status: currentOrder.status,
        new_status: status,
        notes: notes || (tracking_number ? `Shipped with ${carrier} - Tracking: ${tracking_number}` : null),
        changed_by: req.user.id,
        created_at: db.fn.now()
      });

      // Livraison : comptabiliser les ventes (stock déjà décrémenté à la commande)
      if (status === 'delivered' && currentOrder.status !== 'delivered') {
        const orderItems = await trx('order_items')
          .select(['product_id', 'quantity', 'total_price'])
          .where({ order_id: id });
        for (const item of orderItems) {
          await trx('products')
            .where({ id: item.product_id })
            .increment('sales_count', item.quantity)
            .increment('total_revenue', item.total_price);
        }
      }

      // Annulation : restaurer le stock décrémenté à la commande
      if (status === 'cancelled' && !['cancelled', 'delivered'].includes(currentOrder.status)) {
        const orderItems = await trx('order_items')
          .select(['product_id', 'quantity'])
          .where({ order_id: id });
        for (const item of orderItems) {
          await trx('products')
            .where({ id: item.product_id })
            .increment('stock_quantity', item.quantity);
        }
      }
    });

    const updatedOrder = await db('orders')
      .where('id', id)
      .first();

    // Notifier le client par email (non bloquant)
    if (['shipped', 'delivered', 'cancelled'].includes(status)) {
      sendStatusEmailToCustomer(id, status, {
        trackingNumber: tracking_number,
        carrier: custom_carrier_name || carrier,
        estimatedDelivery: estimated_delivery_date
      });
    }

    successResponse(res, { order: updatedOrder }, 'Order status updated successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark order as shipped
 * @route   POST /api/vendor/orders/:id/ship
 * @access  Private/Vendor
 */
exports.markAsShipped = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { tracking_number, carrier, notes } = req.body;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      throw new AppError('No store found for this vendor', 403);
    }

    // Verify vendor has access to this order
    const vendorItems = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .where('oi.order_id', id)
      .whereIn('p.store_id', storeIds)
      .first();

    if (!vendorItems) {
      throw new AppError('You do not have access to this order', 403);
    }

    // Get current order status first
    const currentOrder = await db('orders')
      .where('id', id)
      .select('status')
      .first();

    if (!currentOrder) {
      throw new AppError('Order not found', 404);
    }

    await db.transaction(async (trx) => {
      // Update order
      await trx('orders')
        .where('id', id)
        .update({
          status: 'shipped',
          tracking_number,
          carrier,
          updated_at: db.fn.now()
        });

      // Add to status history
      await trx('order_status_history').insert({
        order_id: id,
        old_status: currentOrder.status,
        new_status: 'shipped',
        notes: notes || `Shipped via ${carrier}. Tracking: ${tracking_number}`,
        changed_by: req.user.id,
        created_at: db.fn.now()
      });
    });

    const updatedOrder = await db('orders')
      .where('id', id)
      .first();

    // Notifier le client par email (non bloquant)
    sendStatusEmailToCustomer(id, 'shipped', {
      trackingNumber: tracking_number,
      carrier
    });

    successResponse(res, { order: updatedOrder }, 'Order marked as shipped successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor orders statistics
 * @route   GET /api/vendor/orders/stats
 * @access  Private/Vendor
 */
exports.getOrdersStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { dateFrom, dateTo } = req.query;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return successResponse(res, {
        total_orders: 0,
        orders_by_status: [],
        total_revenue: 0,
        average_order_value: 0,
        recent_orders: 0
      }, 'No statistics available');
    }

    let query = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds);

    if (dateFrom) {
      query = query.where('o.created_at', '>=', dateFrom);
    }

    if (dateTo) {
      query = query.where('o.created_at', '<=', dateTo);
    }

    // Total orders
    const [{ total_orders }] = await query.clone()
      .countDistinct('o.id as total_orders');

    // Orders by status
    const ordersByStatus = await query.clone()
      .select('o.status')
      .countDistinct('o.id as count')
      .groupBy('o.status');

    // Total revenue
    const [{ total_revenue }] = await query.clone()
      .sum('oi.total_price as total_revenue');

    // Average order value
    const avgOrderValue = total_revenue / total_orders || 0;

    // Recent orders (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [{ recent_orders }] = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .where('o.created_at', '>=', sevenDaysAgo)
      .countDistinct('o.id as recent_orders');

    successResponse(res, {
      total_orders: parseInt(total_orders) || 0,
      orders_by_status: ordersByStatus,
      total_revenue: parseFloat(total_revenue) || 0,
      average_order_value: parseFloat(avgOrderValue.toFixed(2)),
      recent_orders: parseInt(recent_orders) || 0
    }, 'Orders statistics retrieved successfully');

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export vendor orders
 * @route   GET /api/vendor/orders/export
 * @access  Private/Vendor
 */
exports.exportOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { format = 'csv', status, dateFrom, dateTo } = req.query;

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      // No stores, return empty export
      if (format === 'csv') {
        const csv = ['Order Number', 'Status', 'Product', 'Quantity', 'Price', 'Subtotal', 'Date'].join(',');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=orders-${Date.now()}.csv`);
        return res.send('\uFEFF' + csv);
      }
      return successResponse(res, { orders: [] }, 'No orders to export');
    }

    let query = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .select(
        'o.id',
        'o.order_number',
        'o.status',
        'o.total_amount',
        'o.created_at',
        'oi.product_id',
        'p.name as product_name',
        'oi.quantity',
        'oi.unit_price',
        'oi.total_price'
      );

    if (status) {
      query = query.where('o.status', status);
    }

    if (dateFrom) {
      query = query.where('o.created_at', '>=', dateFrom);
    }

    if (dateTo) {
      query = query.where('o.created_at', '<=', dateTo);
    }

    const orders = await query;

    if (format === 'csv') {
      const csv = [
        ['Order Number', 'Status', 'Product', 'Quantity', 'Price', 'Subtotal', 'Date'].join(','),
        ...orders.map(order => [
          order.order_number,
          order.status,
          `"${order.product_name.replace(/"/g, '""')}"`,
          order.quantity,
          order.unit_price,
          order.total_price,
          new Date(order.created_at).toLocaleDateString()
        ].join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=orders-${Date.now()}.csv`);
      res.send('\uFEFF' + csv);
    } else if (format === 'pdf') {
      // Simple HTML format that can be converted to PDF on client
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f4f4f4; }
          </style>
        </head>
        <body>
          <h1>Commandes - Export</h1>
          <p>Date: ${new Date().toLocaleDateString()}</p>
          <table>
            <thead>
              <tr>
                <th>Numéro</th>
                <th>Statut</th>
                <th>Produit</th>
                <th>Quantité</th>
                <th>Prix</th>
                <th>Sous-total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(order => `
                <tr>
                  <td>${order.order_number}</td>
                  <td>${order.status}</td>
                  <td>${order.product_name}</td>
                  <td>${order.quantity}</td>
                  <td>${order.unit_price} FCFA</td>
                  <td>${order.total_price} FCFA</td>
                  <td>${new Date(order.created_at).toLocaleDateString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
        </html>
      `;

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } else {
      successResponse(res, { orders }, 'Orders exported successfully');
    }

  } catch (error) {
    next(error);
  }
};


/**
 * @desc    Mark order payment as received
 * @route   PUT /api/vendor/orders/:id/mark-paid
 * @access  Private/Vendor
 */
exports.markOrderAsPaid = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const order = await db('orders').join('order_items as oi', 'orders.id', 'oi.order_id').join('products as p', 'oi.product_id', 'p.id').join('stores as s', 'p.store_id', 's.id').where('orders.id', id).where('s.owner_id', userId).select('orders.*').first();
    if (!order) throw new AppError('Order not found', 404);
    if (order.payment_status === 'paid') throw new AppError('Already paid', 400);
    await db('orders').where('id', id).update({ payment_status: 'paid', payment_date: db.fn.now(), updated_at: db.fn.now() });
    const updated = await db('orders').where('id', id).first();
    successResponse(res, { order: updated }, 'Payment confirmed');
  } catch (error) {
    next(error);
  }
};


exports.markOrderAsPaid = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const order = await db('orders').join('order_items as oi', 'orders.id', 'oi.order_id').join('products as p', 'oi.product_id', 'p.id').join('stores as s', 'p.store_id', 's.id').where('orders.id', id).where('s.owner_id', userId).select('orders.*').first();
    if (!order) throw new AppError('Order not found', 404);
    if (order.payment_status === 'paid') throw new AppError('Already paid', 400);
    await db('orders').where('id', id).update({ payment_status: 'paid', payment_date: db.fn.now(), updated_at: db.fn.now() });
    const updated = await db('orders').where('id', id).first();
    successResponse(res, { order: updated }, 'Payment confirmed');
  } catch (error) {
    next(error);
  }
};
