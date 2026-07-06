const db = require('./src/config/database');

async function testVendorOrdersAPI() {
  try {
    console.log('🔍 Simulation de l\'API vendor/orders...\n');
    
    const userId = '0008f089-e383-4564-8bb9-20524a42b6a5';
    const page = 1;
    const limit = 50;
    const sortBy = 'created_at';
    const sortOrder = 'desc';
    const offset = (page - 1) * limit;
    
    // Get vendor's store IDs (optimized query)
    const storeIds = await db('stores')
      .where('owner_id', userId)
      .whereNull('deleted_at')
      .pluck('id');
    
    console.log(`🏪 Store IDs: ${storeIds.length}`);
    
    // Get order IDs that contain vendor's products (optimized)
    const vendorOrderIds = await db('order_items as oi')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereIn('p.store_id', storeIds)
      .distinct('oi.order_id')
      .pluck('oi.order_id');
    
    console.log(`📦 Vendor Order IDs: ${vendorOrderIds.length}`);
    
    // Build query for orders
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
    
    // Get total count
    const countQuery = db('orders as o')
      .whereIn('o.id', vendorOrderIds);
    
    const countResult = await countQuery.count('* as count').first();
    const total = countResult ? parseInt(countResult.count) : 0;
    
    console.log(`📊 Total count: ${total}`);
    
    // Apply sorting and pagination
    const orders = await query
      .orderBy(sortBy, sortOrder)
      .limit(limit)
      .offset(offset);
    
    console.log(`\n✅ Récupéré ${orders.length} commandes:\n`);
    
    orders.forEach((order, i) => {
      console.log(`${i + 1}. ${order.order_number}`);
      console.log(`   Client: ${order.customer_name || 'N/A'}`);
      console.log(`   Statut: ${order.status}`);
      console.log(`   Total: ${order.total_amount} FCFA`);
      console.log(`   Adresse: ${order.delivery_address ? JSON.stringify(order.delivery_address).substring(0, 50) + '...' : 'NULL'}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testVendorOrdersAPI();
